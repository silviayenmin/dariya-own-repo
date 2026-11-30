import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { headers } from 'next/headers'
import { getDynamicRolePermissions } from '@/access/roles'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(req: Request) {
  try {
    const payload = await getPayload({ config: await configPromise })
    const headersList = await headers()
    let { user: currentUser } = await payload.auth({ headers: req.headers })
    if (!currentUser) {
      const authRes = await payload.auth({ headers: headersList })
      currentUser = authRes.user
    }

    if (!currentUser) {
      return NextResponse.json({ success: false, error: 'Unauthenticated' }, { status: 401 })
    }

    const role = (currentUser as any).role || (Array.isArray((currentUser as any).roles) ? (currentUser as any).roles[0] : 'publisher')

    // Clear any stale document locks
    try {
      await payload.delete({
        collection: 'payload-locked-documents' as any,
        where: { id: { exists: true } },
        overrideAccess: true,
      })
    } catch {
      // ignore
    }

    if (role === 'admin') {
      return NextResponse.json({
        success: true,
        isAdmin: true,
        role: 'admin',
        permissions: null,
      })
    }

    const perms = await getDynamicRolePermissions(payload, role)

    return NextResponse.json({
      success: true,
      isAdmin: false,
      role,
      permissions: perms || null,
    })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message }, { status: 500 })
  }
}


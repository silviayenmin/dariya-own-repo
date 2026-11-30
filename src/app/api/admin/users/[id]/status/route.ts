import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { headers } from 'next/headers'

export const dynamic = 'force-dynamic'
export const revalidate = 0

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function PATCH(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params
    const payload = await getPayload({ config: await configPromise })
    const headersList = await headers()
    let { user: currentUser } = await payload.auth({ headers: req.headers })
    if (!currentUser) {
      const authRes = await payload.auth({ headers: headersList })
      currentUser = authRes.user
    }

    // Only admin can change user status
    if (!currentUser || (currentUser as any).role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Super Administrators can change user status.' },
        { status: 403 },
      )
    }

    const body = await req.json().catch(() => ({}))
    const { status } = body

    if (!status || !['active', 'inactive'].includes(status)) {
      return NextResponse.json(
        { success: false, error: "Invalid status. Must be 'active' or 'inactive'." },
        { status: 400 },
      )
    }

    // Prevent deactivating own account
    if (String(currentUser.id) === String(id) && status === 'inactive') {
      return NextResponse.json(
        { success: false, error: 'Security restriction: You cannot deactivate your own account.' },
        { status: 400 },
      )
    }

    const target = await payload.findByID({
      collection: 'users',
      id,
    })

    if (!target) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
    }

    const targetName = `${(target as any).firstName || ''}${(target as any).lastName ? ` ${(target as any).lastName}` : ''}`.trim() || target.email

    await payload.update({
      collection: 'users',
      id,
      data: {
        status,
      } as any,
    })

    return NextResponse.json({
      success: true,
      message: `User "${targetName}" is now ${status}.`,
      status,
    })
  } catch (error: any) {
    console.error('[Update User Status] Error:', error)
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to update user status.' },
      { status: 500 },
    )
  }
}


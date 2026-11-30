import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { headers } from 'next/headers'

export const dynamic = 'force-dynamic'
export const revalidate = 0

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params
    const payload = await getPayload({ config: await configPromise })
    const headersList = await headers()
    let { user: currentUser } = await payload.auth({ headers: req.headers })
    if (!currentUser) {
      const authRes = await payload.auth({ headers: headersList })
      currentUser = authRes.user
    }

    if (!currentUser) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const user = await payload.findByID({
      collection: 'users',
      id,
    })

    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        firstName: (user as any).firstName,
        lastName: (user as any).lastName,
        email: user.email,
        mobileNumber: (user as any).mobileNumber || '',
        role: (user as any).role,
        status: (user as any).status || 'active',
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    })
  } catch (error: any) {
    console.error('[Get User] Error:', error)
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to fetch user' },
      { status: 500 },
    )
  }
}

export async function DELETE(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params
    const payload = await getPayload({ config: await configPromise })
    const headersList = await headers()
    let { user: currentUser } = await payload.auth({ headers: req.headers })
    if (!currentUser) {
      const authRes = await payload.auth({ headers: headersList })
      currentUser = authRes.user
    }

    // Only admin can delete users
    if (!currentUser || (currentUser as any).role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Super Administrators can delete users.' },
        { status: 403 },
      )
    }

    // Prevent deleting self
    if (String(currentUser.id) === String(id)) {
      return NextResponse.json(
        { success: false, error: 'Security restriction: You cannot delete your own account.' },
        { status: 400 },
      )
    }

    const target = await payload.findByID({
      collection: 'users',
      id,
      overrideAccess: true,
    })

    if (!target) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
    }

    const targetName = `${(target as any).firstName || ''}${(target as any).lastName ? ` ${(target as any).lastName}` : ''}`.trim() || target.email

    await payload.delete({
      collection: 'users',
      id,
      overrideAccess: true,
    })

    return NextResponse.json({
      success: true,
      message: `User "${targetName}" deleted successfully.`,
    })
  } catch (error: any) {
    console.error('[Delete User] Error:', error)
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to delete user' },
      { status: 500 },
    )
  }
}


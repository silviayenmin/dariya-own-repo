import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { headers } from 'next/headers'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function POST(req: Request) {
  try {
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

    const body = await req.json().catch(() => ({}))
    const { currentPassword, newPassword, confirmPassword } = body || {}

    if (!currentPassword || typeof currentPassword !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Current password is required.' },
        { status: 400 },
      )
    }

    if (!newPassword || typeof newPassword !== 'string') {
      return NextResponse.json(
        { success: false, error: 'New password is required.' },
        { status: 400 },
      )
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 8 characters long.' },
        { status: 400 },
      )
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { success: false, error: 'New passwords do not match.' },
        { status: 400 },
      )
    }

    // Verify current password by attempting a login with the user's email
    try {
      await payload.login({
        collection: 'users',
        data: {
          email: currentUser.email,
          password: currentPassword,
        },
      })
    } catch {
      return NextResponse.json(
        { success: false, error: 'The current password you entered is incorrect.' },
        { status: 400 },
      )
    }

    // Update password
    await payload.update({
      collection: 'users',
      id: currentUser.id,
      data: {
        password: newPassword,
      },
      overrideAccess: true,
    })

    return NextResponse.json({
      success: true,
      message: 'Password changed successfully. Please log in again with your new credentials.',
    })
  } catch (error: any) {
    console.error('[Change Password Error]:', error)
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to update password.' },
      { status: 500 },
    )
  }
}


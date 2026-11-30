import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const rawEmail = body?.email
    const email = typeof rawEmail === 'string' ? rawEmail.toLowerCase().trim() : ''

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid registered email address.' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config: await configPromise })

    // Strict validation: Verify email exists in DB
    const existingUsers = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
    })

    if (!existingUsers?.docs || existingUsers.docs.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'This email address is not registered in our system.',
        },
        { status: 404 },
      )
    }

    const targetUser = existingUsers.docs[0] as any
    if (targetUser?.status === 'inactive') {
      return NextResponse.json(
        {
          success: false,
          error: 'Your account has been deactivated. Please contact your administrator.',
        },
        { status: 403 },
      )
    }

    // Dispatch Payload forgotPassword token & email
    await payload.forgotPassword({
      collection: 'users',
      data: { email },
    })

    return NextResponse.json({
      success: true,
      message: 'Password reset link has been dispatched to your email.',
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to process request.' },
      { status: 500 },
    )
  }
}


import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { headers } from 'next/headers'
import crypto from 'crypto'
import { sendEmail } from '@/lib/email'
import { generatePasswordSetupEmail } from '@/emails/passwordSetupTemplate'

export const dynamic = 'force-dynamic'
export const revalidate = 0

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function POST(req: Request, context: RouteContext) {
  try {
    const { id } = await context.params
    const payload = await getPayload({ config: await configPromise })
    const headersList = await headers()
    let { user: currentUser } = await payload.auth({ headers: req.headers })
    if (!currentUser) {
      const authRes = await payload.auth({ headers: headersList })
      currentUser = authRes.user
    }

    // Only admin can trigger setup email resend
    if (!currentUser || (currentUser as any).role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Super Administrators can resend setup emails.' },
        { status: 403 },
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

    // Generate single-use, time-limited setup token
    const setupToken = crypto.randomBytes(32).toString('hex')
    const tokenExpiration = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours

    // Update user record with the new token
    await payload.update({
      collection: 'users',
      id,
      data: {
        resetPasswordToken: setupToken,
        resetPasswordExpiration: tokenExpiration,
      } as any,
      overrideAccess: true,
    })

    // Construct origin URL
    let origin = process.env.NEXT_PUBLIC_SERVER_URL || ''
    if (!origin) {
      const host = headersList.get('host')
      const proto = headersList.get('x-forwarded-proto') || 'http'
      if (host) origin = `${proto}://${host}`
    }
    if (!origin) origin = 'http://localhost:3000'

    const setupUrl = `${origin.replace(/\/+$/, '')}/admin/reset/${setupToken}?setup=true`

    // Generate branded setup email
    const emailContent = generatePasswordSetupEmail({
      firstName: (target as any).firstName,
      lastName: (target as any).lastName,
      email: target.email,
      role: (target as any).role,
      setupUrl,
      expiresInHours: 24,
    })

    const emailResult = await sendEmail({
      to: target.email,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
    })

    if (!emailResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: emailResult.error || 'SMTP delivery failed. Please verify email settings.',
        },
        { status: 502 },
      )
    }

    return NextResponse.json({
      success: true,
      message: `Password setup email sent to ${target.email} successfully.`,
    })
  } catch (error: any) {
    console.error('[Resend Setup Email] Error:', error)
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to dispatch setup email.' },
      { status: 500 },
    )
  }
}


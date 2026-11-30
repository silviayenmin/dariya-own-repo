import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { headers } from 'next/headers'
import crypto from 'crypto'
import { sendEmail } from '@/lib/email'
import { generatePasswordSetupEmail } from '@/emails/passwordSetupTemplate'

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

    // Enforce role-based access: Only admin can create users
    if (!currentUser || (currentUser as any).role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Super Administrators can create users.' },
        { status: 403 },
      )
    }

    const body = await req.json().catch(() => ({}))
    const { firstName, lastName, email, mobileNumber, role = 'publisher' } = body || {}

    // Validation
    if (!firstName || typeof firstName !== 'string' || !firstName.trim()) {
      return NextResponse.json(
        { success: false, error: 'First name is required.' },
        { status: 400 },
      )
    }

    if (!lastName || typeof lastName !== 'string' || !lastName.trim()) {
      return NextResponse.json(
        { success: false, error: 'Last name is required.' },
        { status: 400 },
      )
    }

    const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
    if (!trimmedEmail) {
      return NextResponse.json(
        { success: false, error: 'Email address is required.' },
        { status: 400 },
      )
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address.' },
        { status: 400 },
      )
    }

    const validRoles = ['admin', 'publisher', 'editor', 'author', 'admissions']
    if (!validRoles.includes(role)) {
      return NextResponse.json(
        { success: false, error: `Invalid role specified: ${role}` },
        { status: 400 },
      )
    }

    // Check if email already registered
    const existing = await payload.find({
      collection: 'users',
      where: {
        email: {
          equals: trimmedEmail,
        },
      },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      return NextResponse.json(
        { success: false, error: `A user with email "${trimmedEmail}" already exists.` },
        { status: 409 },
      )
    }

    // Generate secure temporary random password
    const tempPassword = crypto.randomBytes(32).toString('hex') + 'A1!'

    // Generate single-use, time-limited setup token
    const setupToken = crypto.randomBytes(32).toString('hex')
    const tokenExpiration = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours

    // Create user in Payload
    const newUser = await payload.create({
      collection: 'users',
      data: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: trimmedEmail,
        mobileNumber: typeof mobileNumber === 'string' && mobileNumber.trim() ? mobileNumber.trim() : null,
        role,
        status: 'active',
        password: tempPassword,
        resetPasswordToken: setupToken,
        resetPasswordExpiration: tokenExpiration,
      } as any,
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
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      email: newUser.email,
      role: (newUser as any).role,
      setupUrl,
      expiresInHours: 24,
    })

    // Dispatch email
    let emailSent = false
    let emailError: string | null = null

    try {
      const emailResult = await sendEmail({
        to: trimmedEmail,
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text,
      })

      if (emailResult.success) {
        emailSent = true
      } else {
        emailError = emailResult.error || 'SMTP delivery failed'
        console.warn('[Create User] Email delivery failed:', emailError)
      }
    } catch (mailErr: any) {
      emailError = mailErr?.message || 'Failed to dispatch email'
      console.warn('[Create User] Mail dispatch exception:', mailErr)
    }

    return NextResponse.json({
      success: true,
      message: emailSent
        ? 'User created successfully! A password setup email has been dispatched.'
        : 'User created successfully, but password setup email delivery failed. You can resend it from the user list.',
      emailSent,
      emailError,
      user: {
        id: newUser.id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        role: (newUser as any).role,
        status: (newUser as any).status,
      },
    })
  } catch (error: any) {
    console.error('[Create User] Error:', error)
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to create user.' },
      { status: 500 },
    )
  }
}


import { NextResponse } from 'next/server'
import nodemailer, { type Transporter } from 'nodemailer'
import { getActiveMailTransporter } from '@/lib/nodemailer'

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const testTo = body?.to
    const previewConfig = body?.smtpSettings

    let transporter: Transporter | null = null
    let fromAddress = ''
    let provider: string = 'none'

    // If unsaved credentials were supplied from UI preview, test those directly first
    if (previewConfig && previewConfig.enabled !== false) {
      if (
        previewConfig.provider === 'google' &&
        previewConfig.google?.user &&
        previewConfig.google?.appPassword
      ) {
        const cleanPass = String(previewConfig.google.appPassword).replace(/\s+/g, '').trim()
        const fromName = previewConfig.google.fromName || 'Dariya Notifications'
        const fromEmail = previewConfig.google.fromEmail || previewConfig.google.user
        fromAddress = `"${fromName}" <${fromEmail}>`
        provider = 'google'
        transporter = nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port: 465,
          secure: true,
          auth: {
            user: String(previewConfig.google.user).trim(),
            pass: cleanPass,
          },
          tls: { rejectUnauthorized: false },
        })
      } else if (
        previewConfig.provider === 'brevo' &&
        previewConfig.brevo?.brevoUser &&
        previewConfig.brevo?.brevoKey
      ) {
        const fromName = previewConfig.brevo.fromName || 'Dariya Notifications'
        const fromEmail = previewConfig.brevo.fromEmail || previewConfig.brevo.brevoUser
        fromAddress = `"${fromName}" <${fromEmail}>`
        provider = 'brevo'
        transporter = nodemailer.createTransport({
          host: previewConfig.brevo.brevoHost || 'smtp-relay.brevo.com',
          port: Number(previewConfig.brevo.brevoPort) || 587,
          secure: false,
          auth: {
            user: String(previewConfig.brevo.brevoUser).trim(),
            pass: String(previewConfig.brevo.brevoKey).trim(),
          },
          tls: { rejectUnauthorized: false },
        })
      }
    }

    // Otherwise resolve from saved Site Settings DB / ENV fallback
    if (!transporter) {
      const resolved = await getActiveMailTransporter()
      transporter = resolved.transporter
      fromAddress = resolved.fromAddress
      provider = resolved.provider
    }

    if (!transporter) {
      return NextResponse.json(
        {
          success: false,
          error: 'No active SMTP configuration found. Please fill your SMTP credentials first.',
        },
        { status: 400 },
      )
    }

    await transporter.verify()

    if (testTo) {
      await transporter.sendMail({
        from: fromAddress,
        to: String(testTo).trim(),
        subject: `[Test] SMTP Connection Verified via ${provider.toUpperCase()}`,
        html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; padding: 24px; color: #1e293b; border: 1px solid #e2e8f0; border-radius: 12px; max-width: 560px;">
            <h2 style="color: #124B41; margin-top: 0;">SMTP Configuration Verified!</h2>
            <p>Your email service is working properly through <strong>${provider.toUpperCase()} SMTP</strong>.</p>
            <p><strong>From:</strong> ${fromAddress}</p>
            <p><strong>Timestamp:</strong> ${new Date().toLocaleString()}</p>
          </div>
        `,
      })

      return NextResponse.json({
        success: true,
        message: `SMTP connection verified and test email sent to ${String(testTo).trim()} via ${provider.toUpperCase()}!`,
        provider,
      })
    }

    return NextResponse.json({
      success: true,
      message: `SMTP server connection verified successfully via ${provider.toUpperCase()}!`,
      provider,
      fromAddress,
    })
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        error: err?.message || 'Failed to verify SMTP connection.',
      },
      { status: 500 },
    )
  }
}


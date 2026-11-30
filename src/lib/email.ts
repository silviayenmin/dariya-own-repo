import { getActiveMailTransporter, getTransporter, defaultSenderEmail } from './nodemailer'

export interface SendMailOptions {
  to: string | string[]
  subject: string
  html: string
  text?: string
  from?: string
  replyTo?: string
}

/**
 * Sends an email using Site Settings SMTP (if configured) or ENV nodemailer configuration.
 */
export async function sendEmail(
  options: SendMailOptions,
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const active = await getActiveMailTransporter()
    const transporter = active.transporter || getTransporter()

    const recipients = Array.isArray(options.to) ? options.to.join(', ') : options.to
    const fromAddress = options.from || active.fromAddress || defaultSenderEmail

    const info = await transporter.sendMail({
      from: fromAddress,
      to: recipients,
      subject: options.subject,
      html: options.html,
      text: options.text,
      replyTo: options.replyTo,
    })

    console.log(`[Mail Dispatcher] Email sent successfully. MessageId: ${info.messageId}`)
    return {
      success: true,
      messageId: info.messageId,
    }
  } catch (err: any) {
    console.error('[Mail Dispatcher] Failed to dispatch email:', err)
    return {
      success: false,
      error: err?.message || 'Failed to dispatch email.',
    }
  }
}

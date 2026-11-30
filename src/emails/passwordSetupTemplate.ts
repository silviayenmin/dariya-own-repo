export interface PasswordSetupEmailData {
  firstName: string
  lastName?: string | null
  email: string
  role?: string
  setupUrl: string
  expiresInHours?: number
}

const ROLE_LABELS: Record<string, string> = {
  admin: 'Super Admin',
  publisher: 'Publisher',
  editor: 'Publisher',
  author: 'Content Author',
  admissions: 'Admission Officer',
}

export function generatePasswordSetupEmail(data: PasswordSetupEmailData): {
  subject: string
  html: string
  text: string
} {
  const {
    firstName = 'Administrator',
    lastName = '',
    email = '',
    role = 'publisher',
    setupUrl,
    expiresInHours = 24,
  } = data

  const fullName = `${firstName}${lastName ? ` ${lastName}` : ''}`.trim()
  const roleLabel = ROLE_LABELS[role.toLowerCase()] || role
  const subject = 'Set Up Your Account Password - Dariya'

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f8fafc; padding: 40px 15px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 580px; background-color: #ffffff; border-radius: 14px; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; overflow: hidden;">
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 32px 30px; text-align: center; border-bottom: 3px solid #124B41;">
              <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 700; letter-spacing: 0.5px;">Dariya</h1>
              <p style="margin: 6px 0 0; color: #94a3b8; font-size: 13px;">Management Portal &bull; Account Setup</p>
            </td>
          </tr>
          
          <!-- Body Content -->
          <tr>
            <td style="padding: 36px 36px 28px;">
              <h2 style="margin: 0 0 16px; font-size: 20px; font-weight: 700; color: #0f172a;">Welcome to Dariya</h2>
              
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #334155;">
                Hello <strong>${fullName}</strong>,
              </p>
              
              <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6; color: #334155;">
                An administrator has created your administrator account for the <strong>Dariya Management Portal</strong>. To activate your account, please set your password by clicking the button below:
              </p>

              <!-- Account Summary Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; margin: 0 0 24px 0;">
                <tr>
                  <td style="padding: 16px 20px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="font-size: 13px; color: #64748b; padding-bottom: 6px; width: 110px;">Registered Email:</td>
                        <td style="font-size: 13.5px; font-weight: 600; color: #0f172a; padding-bottom: 6px;">${email}</td>
                      </tr>
                      <tr>
                        <td style="font-size: 13px; color: #64748b;">Assigned Role:</td>
                        <td style="font-size: 13.5px; font-weight: 600; color: #124B41;">${roleLabel}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Call to Action Button -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin: 28px 0;">
                <tr>
                  <td align="center">
                    <a href="${setupUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background-color: #124B41; color: #ffffff; text-decoration: none; padding: 14px 34px; font-size: 15px; font-weight: 600; border-radius: 8px; box-shadow: 0 4px 12px rgba(18, 75, 65, 0.35);">
                      Set Up My Password &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 10px; font-size: 13px; color: #64748b; line-height: 1.5;">
                If the button above does not work, copy and paste this link into your browser:
              </p>
              <p style="margin: 0 0 24px; font-size: 12px; color: #124B41; word-break: break-all; background-color: #f1f5f9; padding: 10px 12px; border-radius: 6px; font-family: monospace;">
                ${setupUrl}
              </p>
              
              <div style="border-top: 1px solid #f1f5f9; padding-top: 20px; margin-top: 24px;">
                <p style="margin: 0 0 8px; font-size: 12.5px; color: #64748b; line-height: 1.5;">
                  &bull; This link is single-use and will expire in <strong>${expiresInHours} hours</strong>.
                </p>
                <p style="margin: 0; font-size: 12.5px; color: #64748b; line-height: 1.5;">
                  &bull; Once you choose a secure password, you will be able to log in to the portal with full access matching your assigned role.
                </p>
              </div>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 20px 36px; text-align: center; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                Dariya &bull; Enterprise Administration
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `

  const text = `
Welcome to Dariya

Hello ${fullName},

An administrator has created your administrator account for the Dariya Management Portal.

Registered Email: ${email}
Assigned Role: ${roleLabel}

Please click the link below to set your password and activate your account (valid for ${expiresInHours} hours):
${setupUrl}

If you have any questions, please contact your portal administrator.
  `.trim()

  return {
    subject,
    html,
    text,
  }
}


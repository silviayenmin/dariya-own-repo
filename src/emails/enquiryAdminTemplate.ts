import { EnquiryFormData, AdminEmailConfig } from './types';

function replaceVariables(template: string, data: EnquiryFormData): string {
  if (!template) return '';
  return template
    .replace(/\{\{fullName\}\}/g, data.fullName || 'N/A')
    .replace(/\{\{phoneNumber\}\}/g, data.phoneNumber || 'N/A')
    .replace(/\{\{email\}\}/g, data.email || 'N/A')
    .replace(/\{\{programOfInterest\}\}/g, data.programOfInterest || 'General Enquiry')
    .replace(/\{\{submittedAt\}\}/g, data.submittedAt || new Date().toLocaleString())
    .replace(/\{\{message\}\}/g, data.message || '');
}

export function generateAdminEnquiryEmail(
  data: EnquiryFormData,
  logoUrl: string = 'cid:schoolLogo',
  frameUrl: string = 'cid:brandFrame',
  config?: AdminEmailConfig,
  envelopeUrl: string = 'cid:adminEnvelope'
): { subject: string; html: string; text: string } {
  const {
    fullName = 'N/A',
    phoneNumber = 'N/A',
    email = 'N/A',
    programOfInterest = 'General Enquiry',
    message = '',
    submittedAt = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }),
  } = data;

  const rawSubject = config?.subject || 'New Admission Enquiry - {{fullName}} ({{programOfInterest}})';
  const subject = replaceVariables(rawSubject, data);

  const text = `
Contact Enquiry

Parent / Guardian: ${fullName}
Program of interest: ${programOfInterest}
Phone Number: ${phoneNumber}
Email: ${email}
${message && message.trim() ? `\nMessage:\n${message.trim()}\n` : ''}
Submitted At: ${submittedAt}
---
Mount Zion Matriculation Higher Secondary School - Admin Notification
`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Contact Enquiry - Mount Zion Matriculation Higher Secondary School</title>
  <style>
    body { margin: 0 !important; padding: 0 !important; width: 100% !important; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F4F6F8 !important; }
    @media only screen and (max-width: 600px) {
      .email-wrapper { padding: 12px 6px !important; }
      .email-shell { width: 100% !important; max-width: 100% !important; border-radius: 0 !important; }
      .mobile-padding { padding-left: 16px !important; padding-right: 16px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; width: 100% !important; background-color: #F4F6F8;">
  <!-- Hidden Preheader Text for Clean Push Notification Previews -->
  <div style="display: none; font-size: 1px; color: #fefefe; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden; mso-hide: all;">
    New admission enquiry received from ${fullName} for ${programOfInterest} (Phone: ${phoneNumber}).
    &zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
  </div>
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="#F4F6F8" style="border-collapse: collapse; background-color: #F4F6F8;">
    <tr>
      <td align="center" class="email-wrapper" style="padding: 30px 10px; background-color: #F4F6F8;">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" class="email-shell" style="max-width: 520px; margin: 0 auto; background-color: #FFFFFF; border-radius: 0; overflow: hidden; border-collapse: collapse; box-shadow: none; border: 1px solid #EDEDED;">
          
          <!-- Header with Centered School Logo -->
          <tr>
            <td align="center" bgcolor="#FFFFFF" style="padding: 24px 20px 20px 20px; background-color: #FFFFFF; border-bottom: 1px solid #F0F0F0; text-align: center;">
              <img src="${logoUrl}" alt="Mount Zion Matriculation Higher Secondary School" width="210" style="display: block; margin: 0 auto; width: 210px; max-width: 210px; height: auto;" />
            </td>
          </tr>

          <!-- Envelope Illustration & Title (No Badge) -->
          <tr>
            <td align="center" bgcolor="#FFFFFF" class="mobile-padding" style="padding: 32px 24px 24px 24px; background-color: #FFFFFF; text-align: center;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center" style="margin: 0 auto;">
                <tr>
                  <td align="center" style="padding-bottom: 24px; line-height: 0;">
                    <img src="${envelopeUrl}" alt="Contact Enquiry" width="116" height="53" style="display: block; margin: 0 auto; width: 116px; max-width: 116px; height: auto; border: 0;" />
                  </td>
                </tr>
              </table>
              <h1 style="margin: 0; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 22px; font-weight: 700; color: #18181B; line-height: 1.25; text-align: center;">
                Contact Enquiry
              </h1>
            </td>
          </tr>

          <!-- Summary Card (Beige / Peach #FFF4E6 Box, 46px Equal Padding) -->
          <tr>
            <td bgcolor="#FFFFFF" class="mobile-padding" style="padding: 0 46px 46px 46px; background-color: #FFFFFF;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: separate; border-radius: 0; background-color: #FFF4E6; border: 1px solid #FFE9D1; overflow: hidden;">
                
                <!-- Row 1: Parent / Guardian -->
                <tr>
                  <td bgcolor="#FFF4E6" style="padding: 12px 18px; border-bottom: 1px solid #FFE6C6;">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td width="42%" valign="middle" align="left" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13.5px; color: #3F3F3F;">
                          Parent / Guardian
                        </td>
                        <td width="58%" valign="middle" align="left" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 700; color: #18181B;">
                          ${fullName}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Row 2: Program of interest -->
                <tr>
                  <td bgcolor="#FFF4E6" style="padding: 12px 18px; border-bottom: 1px solid #FFE6C6;">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td width="42%" valign="middle" align="left" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13.5px; color: #3F3F3F;">
                          Program of interest
                        </td>
                        <td width="58%" valign="middle" align="left" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 700; color: #18181B;">
                          ${programOfInterest}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Row 3: Phone Number -->
                <tr>
                  <td bgcolor="#FFF4E6" style="padding: 12px 18px; border-bottom: 1px solid #FFE6C6;">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td width="42%" valign="middle" align="left" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13.5px; color: #3F3F3F;">
                          Phone Number
                        </td>
                        <td width="58%" valign="middle" align="left" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 700; color: #18181B;">
                          ${phoneNumber}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Row 4: Email -->
                <tr>
                  <td bgcolor="#FFF4E6" style="padding: 12px 18px; border-bottom: 1px solid #FFE6C6;">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td width="42%" valign="middle" align="left" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13.5px; color: #3F3F3F;">
                          Email
                        </td>
                        <td width="58%" valign="middle" align="left" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 700; color: #18181B; word-break: break-all;">
                          ${email}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Row 5: Message (Kila message - Bold text same like user) -->
                <tr>
                  <td bgcolor="#FFF4E6" style="padding: 20px 26px 20px 26px; text-align: center;">
                    <div style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 12px; color: #3F3F3F; margin-bottom: 6px; text-align: center;">
                      Message
                    </div>
                    <p style="margin: 0; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 12.5px; font-weight: 700; color: #262626; line-height: 1.55; text-align: center;">
                      <strong>${message && message.trim() ? message.trim() : '—'}</strong>
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>

          <!-- Sleek Black Footer (Same as User Email) -->
          <tr>
            <td bgcolor="#080808" class="mobile-padding" style="padding: 24px 20px 18px 20px; background-color: #080808; text-align: center;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center" style="margin: 0 auto 16px auto;">
                <tr>
                  <td align="center" style="padding: 0 5px;">
                    <a href="https://facebook.com" target="_blank" style="text-decoration: none; display: inline-block;">
                      <img src="cid:socialFb" alt="Facebook" width="16" height="16" style="display: block; width: 16px; height: 16px;" />
                    </a>
                  </td>
                  <td align="center" style="padding: 0 5px;">
                    <a href="https://youtube.com" target="_blank" style="text-decoration: none; display: inline-block;">
                      <img src="cid:socialYt" alt="YouTube" width="16" height="16" style="display: block; width: 16px; height: 16px;" />
                    </a>
                  </td>
                  <td align="center" style="padding: 0 5px;">
                    <a href="https://x.com" target="_blank" style="text-decoration: none; display: inline-block;">
                      <img src="cid:socialX" alt="X" width="16" height="16" style="display: block; width: 16px; height: 16px;" />
                    </a>
                  </td>
                  <td align="center" style="padding: 0 5px;">
                    <a href="https://linkedin.com" target="_blank" style="text-decoration: none; display: inline-block;">
                      <img src="cid:socialLinkedin" alt="LinkedIn" width="16" height="16" style="display: block; width: 16px; height: 16px;" />
                    </a>
                  </td>
                  <td align="center" style="padding: 0 5px;">
                    <a href="https://instagram.com" target="_blank" style="text-decoration: none; display: inline-block;">
                      <img src="cid:socialInsta" alt="Instagram" width="16" height="16" style="display: block; width: 16px; height: 16px;" />
                    </a>
                  </td>
                </tr>
              </table>
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 0 auto 14px auto;">
                <tr>
                  <td align="center" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 11px; color: #FFFFFF; line-height: 1.8;">
                    <span style="display: inline-block; margin: 0 8px;">
                      <img src="cid:iconPhone" alt="" width="11" height="11" style="vertical-align: middle; margin-right: 4px; display: inline-block;" />
                      <a href="tel:+917373751513" style="color: #FFFFFF; text-decoration: none;">+91 73737 51513</a>
                    </span>
                    <span style="display: inline-block; margin: 0 8px;">
                      <img src="cid:iconMail" alt="" width="11" height="11" style="vertical-align: middle; margin-right: 4px; display: inline-block;" />
                      <a href="mailto:mountzion@gmail.com" style="color: #FFFFFF; text-decoration: none;">mountzion@gmail.com</a>
                    </span>
                    <span style="display: inline-block; margin: 0 8px;">
                      <img src="cid:iconGlobe" alt="" width="11" height="11" style="vertical-align: middle; margin-right: 4px; display: inline-block;" />
                      <a href="https://www.mountzion.com" target="_blank" style="color: #FFFFFF; text-decoration: none;">www.mountzion.com</a>
                    </span>
                  </td>
                </tr>
              </table>
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td align="center" style="border-top: 1px solid #1C1C1E; padding-top: 12px; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 10px; color: #71717A; line-height: 1.4; text-align: center;">
                    &copy; ${new Date().getFullYear()} Mount Zion Matriculation Higher Secondary School. All Rights Reserved.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

  return { subject, html, text };
}

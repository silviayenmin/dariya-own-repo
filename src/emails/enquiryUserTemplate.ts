import { EnquiryFormData, UserEmailConfig } from './types';

export interface UserEmailIconUrls {
  fb?: string;
  yt?: string;
  x?: string;
  linkedin?: string;
  insta?: string;
  phone?: string;
  mail?: string;
  globe?: string;
}

function replaceVariables(template: string, data: EnquiryFormData): string {
  if (!template) return '';
  return template
    .replace(/\{\{fullName\}\}/g, data.fullName || 'Parent / Student')
    .replace(/\{\{phoneNumber\}\}/g, data.phoneNumber || 'N/A')
    .replace(/\{\{email\}\}/g, data.email || 'N/A')
    .replace(/\{\{programOfInterest\}\}/g, data.programOfInterest || 'General Enquiry')
    .replace(/\{\{submittedAt\}\}/g, data.submittedAt || new Date().toLocaleString())
    .replace(/\{\{message\}\}/g, data.message || '');
}

export function generateUserEnquiryEmail(
  data: EnquiryFormData,
  logoUrl: string = 'cid:schoolLogo',
  frameUrl: string = 'cid:brandFrame',
  config?: UserEmailConfig,
  envelopeUrl: string = 'cid:envelopeSuccess',
  icons?: UserEmailIconUrls,
  btnVisitUrl: string = 'cid:btnVisit'
): { subject: string; html: string; text: string } {
  const {
    fullName = 'Parent / Student',
    phoneNumber = '',
    email = '',
    programOfInterest = 'Academic Program',
    message = '',
    submittedAt = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }),
  } = data;

  const rawSubject = config?.subject && !config.subject.includes("Thank You for Your Enquiry")
    ? config.subject
    : "Enquiry Received! - Mount Zion Matriculation Higher Secondary School";
  const subject = replaceVariables(rawSubject, data);

  // Locked exact design template as required by user
  const title = "Enquiry Received!";
  const subheading = "Thank you! Your application has been received.";

  const acknowledgementText = `Thank you for showing interest in MountZion School. We have received your admission enquiry for <strong>${programOfInterest}</strong>. Our admissions team will call you within 1–2 working days.`;

  const summaryHeading = "Your Enquiry Summary";
  // Default quote shown in design if user did not provide a custom note
  const defaultQuote = 'Every classroom, teacher, and activity at Mount Zion is designed to spark brilliance, build confidence, and shape resilient achievers who are ready to lead with purpose.';
  const displayMessage = message && message.trim() ? message.trim() : defaultQuote;

  const iconFb = icons?.fb || 'cid:socialFb';
  const iconYt = icons?.yt || 'cid:socialYt';
  const iconX = icons?.x || 'cid:socialX';
  const iconLinkedin = icons?.linkedin || 'cid:socialLinkedin';
  const iconInsta = icons?.insta || 'cid:socialInsta';
  const iconPhone = icons?.phone || 'cid:iconPhone';
  const iconMail = icons?.mail || 'cid:iconMail';
  const iconGlobe = icons?.globe || 'cid:iconGlobe';

  const text = `
Dear ${fullName},

${title}
${subheading}

${acknowledgementText.replace(/<[^>]+>/g, '')}

--- ${summaryHeading} ---
Full name: ${fullName}
Phone Number: ${phoneNumber || 'N/A'}
Email: ${email || 'N/A'}
Program of interest: ${programOfInterest}

Message:
"${displayMessage}"

What happens next:
✦ Our admissions team will review your enquiry.
✦ We'll contact you soon to answer your questions.
✦ Discover more about our school: https://mountzion.ac.in

Warm regards,
Admissions Office
Mountzion School, Pudukkottai

Contact:
Phone: +91 73737 51513 | Email: mountzion@gmail.com | Website: www.mountzion.com
This is an automated acknowledgement of your enquiry. Please do not reply to this email.
`;

  const html = `
<!DOCTYPE html>
<html lang="en" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>${title}</title>
  <style>
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    body { height: 100% !important; margin: 0 !important; padding: 0 !important; width: 100% !important; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F4F6F8 !important; }

    @media only screen and (max-width: 600px) {
      .email-wrapper { padding: 12px 6px !important; }
      .email-shell { width: 100% !important; max-width: 100% !important; border-radius: 0 !important; }
      .mobile-padding { padding-left: 16px !important; padding-right: 16px !important; }
      .contact-col { display: block !important; width: 100% !important; text-align: center !important; margin-bottom: 8px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; width: 100% !important; background-color: #F4F6F8; -webkit-font-smoothing: antialiased;">
  <!-- Hidden Preheader Text for Clean Push Notification Previews -->
  <div style="display: none; font-size: 1px; color: #fefefe; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden; mso-hide: all;">
    Thank you ${fullName}! We have received your admission enquiry for ${programOfInterest}. Our admissions team will contact you soon.
    &zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
  </div>
  <!-- Clean Outer Wrapper (Light Gray Backdrop) -->
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="#F4F6F8" style="border-collapse: collapse; background-color: #F4F6F8;">
    <tr>
      <td align="center" class="email-wrapper" style="padding: 30px 10px; background-color: #F4F6F8;">
        
        <!-- Main Card Container (max-width 520px, White background, sharp corners) -->
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" class="email-shell" style="max-width: 520px; margin: 0 auto; background-color: #FFFFFF; border-radius: 0; overflow: hidden; border-collapse: collapse; box-shadow: none; border: 1px solid #EDEDED;">
          
          <!-- 1. Header with Centered School Logo -->
          <tr>
            <td align="center" bgcolor="#FFFFFF" style="padding: 24px 20px 20px 20px; background-color: #FFFFFF; border-bottom: 1px solid #F0F0F0; text-align: center;">
              <img 
                src="${logoUrl}" 
                alt="Mount Zion Matriculation Higher Secondary School" 
                width="210"
                style="display: block; margin: 0 auto; width: 210px; max-width: 210px; height: auto;" 
              />
            </td>
          </tr>

          <!-- 2. Status Hero (Envelope Illustration + Title + Subtitle) -->
          <tr>
            <td align="center" bgcolor="#FFFFFF" class="mobile-padding" style="padding: 30px 24px 40px 24px; background-color: #FFFFFF; text-align: center;">
              <!-- Envelope Success Illustration -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center" style="margin: 0 auto;">
                <tr>
                  <td align="center" style="padding-bottom: 36px; line-height: 0;">
                    <img 
                      src="${envelopeUrl}" 
                      alt="Enquiry Received" 
                      width="82" 
                      height="66"
                      style="display: block; margin: 0 auto; width: 82px; max-width: 82px; height: auto; border: 0;"
                    />
                  </td>
                </tr>
              </table>

              <!-- Headline -->
              <h1 style="margin: 0 0 6px 0; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 22px; font-weight: 700; color: #18181B; line-height: 1.25; text-align: center;">
                ${title}
              </h1>

              <!-- Subtitle -->
              <p style="margin: 0; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13.5px; color: #71717A; line-height: 1.4; text-align: center;">
                ${subheading}
              </p>
            </td>
          </tr>

          <!-- 3. Greeting Section & Summary Box (Full White Background, 46px Equal Padding) -->
          <tr>
            <td bgcolor="#FFFFFF" class="mobile-padding" style="padding: 24px 46px 46px 46px; background-color: #FFFFFF;">
              
              <!-- Greeting intro paragraph -->
              <div style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13.5px; line-height: 1.6; color: #3F3F46; margin-bottom: 18px;">
                <p style="margin: 0 0 8px 0; font-size: 14px; color: #18181B;">
                  Dear <strong style="color: #18181B;">${fullName}</strong>,
                </p>
                <p style="margin: 0 0 10px 0; font-size: 13.5px; line-height: 1.6; color: #3F3F46;">
                  ${acknowledgementText}
                </p>
                <p style="margin: 0; font-size: 12px; color: #71717A; line-height: 1.5;">
                  This is an automated acknowledgement. Please do not reply to this email.
                </p>
              </div>

              <!-- 4. Peach Summary Box Card -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: separate; border-radius: 0; background-color: #FFF4E6; border: 1px solid #FFE9D1;">
                
                <!-- Box Header -->
                <tr>
                  <td bgcolor="#FFE8CA" style="padding: 12px 18px; background-color: #FFE8CA;">
                    <strong style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13.5px; font-weight: 700; color: #262626; display: block;">
                      ${summaryHeading}
                    </strong>
                  </td>
                </tr>

                <!-- Row 1: Full name -->
                <tr>
                  <td bgcolor="#FFF4E6" style="padding: 10px 18px; border-bottom: 1px solid #FFE6C6;">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td width="38%" valign="middle" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13px; color: #3F3F3F;">
                          Full name
                        </td>
                        <td width="62%" valign="middle" align="left" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13.5px; font-weight: 700; color: #18181B;">
                          ${fullName}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Row 2: Phone Number -->
                <tr>
                  <td bgcolor="#FFF4E6" style="padding: 10px 18px; border-bottom: 1px solid #FFE6C6;">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td width="38%" valign="middle" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13px; color: #3F3F3F;">
                          Phone Number
                        </td>
                        <td width="62%" valign="middle" align="left" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13.5px; font-weight: 700; color: #18181B;">
                          ${phoneNumber || 'N/A'}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Row 3: Email -->
                <tr>
                  <td bgcolor="#FFF4E6" style="padding: 10px 18px; border-bottom: 1px solid #FFE6C6;">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td width="38%" valign="middle" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13px; color: #3F3F3F;">
                          Email
                        </td>
                        <td width="62%" valign="middle" align="left" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13.5px; font-weight: 700; color: #18181B; word-break: break-all;">
                          ${email || 'N/A'}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Row 4: Program of interest -->
                <tr>
                  <td bgcolor="#FFF4E6" style="padding: 10px 18px; border-bottom: 1px solid #FFE6C6;">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td width="38%" valign="middle" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13px; color: #3F3F3F;">
                          Program of interest
                        </td>
                        <td width="62%" valign="middle" align="left" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13.5px; font-weight: 700; color: #18181B;">
                          ${programOfInterest}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Row 5: Message Quote Block -->
                <tr>
                  <td bgcolor="#FFF4E6" align="center" style="padding: 20px 26px 20px 26px; text-align: center;">
                    <div style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 12px; color: #3F3F3F; margin-bottom: 6px; text-align: center;">
                      Message
                    </div>
                    <p style="margin: 0; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 12.5px; font-weight: 700; color: #262626; line-height: 1.55; text-align: center;">
                      ${displayMessage}
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>

          <!-- 5. "What happens next" Section (Clean White Background) -->
          <tr>
            <td bgcolor="#FFFFFF" class="mobile-padding" style="padding: 26px 28px 16px 28px; background-color: #FFFFFF;">
              <h3 style="margin: 0 0 14px 0; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 16px; font-weight: 700; color: #18181B; text-align: left;">
                What happens next
              </h3>

              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <!-- Bullet 1 -->
                <tr>
                  <td valign="top" width="22" style="font-size: 14px; line-height: 1.6; color: #FFA93D; padding-bottom: 8px;">
                    ✦
                  </td>
                  <td valign="top" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13.5px; line-height: 1.6; color: #3F3F46; padding-bottom: 8px;">
                    Our admissions team will review your enquiry.
                  </td>
                </tr>
                <!-- Bullet 2 -->
                <tr>
                  <td valign="top" width="22" style="font-size: 14px; line-height: 1.6; color: #FFA93D; padding-bottom: 8px;">
                    ✦
                  </td>
                  <td valign="top" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13.5px; line-height: 1.6; color: #3F3F46; padding-bottom: 8px;">
                    We’ll contact you soon to answer your questions.
                  </td>
                </tr>
                <!-- Bullet 3 -->
                <tr>
                  <td valign="top" width="22" style="font-size: 14px; line-height: 1.6; color: #FFA93D; padding-bottom: 8px;">
                    ✦
                  </td>
                  <td valign="top" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13.5px; line-height: 1.6; color: #3F3F46; padding-bottom: 8px;">
                    Discover more about our school
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 6. Call To Action Button (Exact Design Pill Button) -->
          <tr>
            <td bgcolor="#FFFFFF" align="center" style="padding: 12px 24px 28px 24px; background-color: #FFFFFF; text-align: center;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center" style="margin: 0 auto;">
                <tr>
                  <td align="center">
                    <a 
                      href="https://mountzion.ac.in" 
                      target="_blank" 
                      style="display: inline-block; text-decoration: none;"
                    >
                      <img 
                        src="${btnVisitUrl}" 
                        alt="Visit Website" 
                        width="196" 
                        height="49" 
                        style="display: block; width: 196px; max-width: 196px; height: auto; border: 0; outline: none; margin: 0 auto;" 
                      />
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- 7. Sign-off Section -->
          <tr>
            <td bgcolor="#FFFFFF" class="mobile-padding" style="padding: 0 28px 24px 28px; background-color: #FFFFFF;">
              <p style="margin: 0; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 13.5px; line-height: 1.6; color: #3F3F46;">
                Warm regards,<br>
                <strong style="color: #18181B; font-weight: 700;">Admissions Office</strong><br>
                Mountzion School, Pudukkottai
              </p>
            </td>
          </tr>

          <!-- 8. Sleek Black Footer (#080808) -->
          <tr>
            <td bgcolor="#080808" class="mobile-padding" style="padding: 24px 20px 18px 20px; background-color: #080808; text-align: center;">
              
              <!-- Social Media Icons Row -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center" style="margin: 0 auto 16px auto;">
                <tr>
                  <!-- Facebook -->
                  <td align="center" style="padding: 0 5px;">
                    <a href="https://facebook.com" target="_blank" style="text-decoration: none; display: inline-block;">
                      <img src="${iconFb}" alt="Facebook" width="16" height="16" style="display: block; width: 16px; height: 16px;" />
                    </a>
                  </td>
                  <!-- YouTube -->
                  <td align="center" style="padding: 0 5px;">
                    <a href="https://youtube.com" target="_blank" style="text-decoration: none; display: inline-block;">
                      <img src="${iconYt}" alt="YouTube" width="16" height="16" style="display: block; width: 16px; height: 16px;" />
                    </a>
                  </td>
                  <!-- Twitter / X -->
                  <td align="center" style="padding: 0 5px;">
                    <a href="https://x.com" target="_blank" style="text-decoration: none; display: inline-block;">
                      <img src="${iconX}" alt="X" width="16" height="16" style="display: block; width: 16px; height: 16px;" />
                    </a>
                  </td>
                  <!-- LinkedIn -->
                  <td align="center" style="padding: 0 5px;">
                    <a href="https://linkedin.com" target="_blank" style="text-decoration: none; display: inline-block;">
                      <img src="${iconLinkedin}" alt="LinkedIn" width="16" height="16" style="display: block; width: 16px; height: 16px;" />
                    </a>
                  </td>
                  <!-- Instagram -->
                  <td align="center" style="padding: 0 5px;">
                    <a href="https://instagram.com" target="_blank" style="text-decoration: none; display: inline-block;">
                      <img src="${iconInsta}" alt="Instagram" width="16" height="16" style="display: block; width: 16px; height: 16px;" />
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Contact Info Details Row (Phone, Email, Website) -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 0 auto 14px auto;">
                <tr>
                  <td align="center" style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 11px; color: #FFFFFF; line-height: 1.8;">
                    <!-- Phone -->
                    <span style="display: inline-block; margin: 0 8px;">
                      <img src="${iconPhone}" alt="" width="11" height="11" style="vertical-align: middle; margin-right: 4px; display: inline-block;" />
                      <a href="tel:+917373751513" style="color: #FFFFFF; text-decoration: none;">+91 73737 51513</a>
                    </span>
                    <!-- Email -->
                    <span style="display: inline-block; margin: 0 8px;">
                      <img src="${iconMail}" alt="" width="11" height="11" style="vertical-align: middle; margin-right: 4px; display: inline-block;" />
                      <a href="mailto:mountzion@gmail.com" style="color: #FFFFFF; text-decoration: none;">mountzion@gmail.com</a>
                    </span>
                    <!-- Website -->
                    <span style="display: inline-block; margin: 0 8px;">
                      <img src="${iconGlobe}" alt="" width="11" height="11" style="vertical-align: middle; margin-right: 4px; display: inline-block;" />
                      <a href="https://www.mountzion.com" target="_blank" style="color: #FFFFFF; text-decoration: none;">www.mountzion.com</a>
                    </span>
                  </td>
                </tr>
              </table>

              <!-- Bottom Copyright Note -->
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

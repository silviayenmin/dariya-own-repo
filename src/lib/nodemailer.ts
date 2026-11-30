import nodemailer, { type Transporter } from 'nodemailer';
import * as path from 'path';
import * as fs from 'fs';

export const getTransporter = () => {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = parseInt(process.env.SMTP_PORT || '465', 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASS || '';

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
    family: 4,
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
    tls: {
      rejectUnauthorized: false,
    },
  } as any);
};

export interface ActiveSmtpResult {
  transporter: Transporter | null;
  fromAddress: string;
  provider: 'google' | 'brevo' | 'env' | 'none';
}

/**
 * Dynamically resolves SMTP transporter from Site Settings (`smtpSettings`)
 * with automatic fallback to `.env` SMTP credentials.
 */
export const getActiveMailTransporter = async (payloadInstance?: any): Promise<ActiveSmtpResult> => {
  try {
    let payload = payloadInstance;
    if (!payload) {
      const { getPayload } = await import('payload');
      const configPromise = (await import('@payload-config')).default;
      payload = await getPayload({ config: configPromise });
    }

    const siteSettings: any = await payload.findGlobal({
      slug: 'site-settings',
      depth: 0,
      draft: true,
    });

    const smtp = siteSettings?.smtpSettings;
    if (smtp && smtp.enabled !== false) {
      if (smtp.provider === 'google' && smtp.google?.user && smtp.google?.appPassword) {
        const cleanPassword = String(smtp.google.appPassword).replace(/\s+/g, '').trim();
        const fromName =
          smtp.google.fromName ||
          siteSettings?.general?.siteName ||
          'Dariya Notifications';
        const fromEmail = smtp.google.fromEmail || smtp.google.user;
        return {
          transporter: nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 465,
            secure: true,
            auth: {
              user: smtp.google.user.trim(),
              pass: cleanPassword,
            },
            family: 4,
            connectionTimeout: 15000,
            greetingTimeout: 15000,
            socketTimeout: 20000,
            tls: { rejectUnauthorized: false },
          } as any),
          fromAddress: `"${fromName}" <${fromEmail}>`,
          provider: 'google',
        };
      }

      if (smtp.provider === 'brevo' && smtp.brevo?.brevoUser && smtp.brevo?.brevoKey) {
        const fromName =
          smtp.brevo.fromName ||
          siteSettings?.general?.siteName ||
          'Dariya Notifications';
        const fromEmail = smtp.brevo.fromEmail || smtp.brevo.brevoUser;
        return {
          transporter: nodemailer.createTransport({
            host: smtp.brevo.brevoHost || 'smtp-relay.brevo.com',
            port: Number(smtp.brevo.brevoPort) || 587,
            secure: false,
            auth: {
              user: smtp.brevo.brevoUser.trim(),
              pass: smtp.brevo.brevoKey.trim(),
            },
            family: 4,
            connectionTimeout: 15000,
            greetingTimeout: 15000,
            socketTimeout: 20000,
            tls: { rejectUnauthorized: false },
          } as any),
          fromAddress: `"${fromName}" <${fromEmail}>`,
          provider: 'brevo',
        };
      }
    }
  } catch (err) {
    console.warn('[Mail] Falling back to ENV SMTP configuration:', err);
  }

  if (process.env.SMTP_USER && (process.env.SMTP_PASS || process.env.SMTP_PASSWORD)) {
    return {
      transporter: getTransporter(),
      fromAddress: defaultSenderEmail,
      provider: 'env',
    };
  }

  return {
    transporter: null,
    fromAddress: defaultSenderEmail,
    provider: 'none',
  };
};

export const defaultSenderEmail =
  process.env.SMTP_FROM_EMAIL || `"Dariya Notifications" <${process.env.SMTP_USER || 'notifications@dariya.com'}>`;

export const adminRecipientEmail =
  process.env.ADMIN_NOTIFICATION_EMAIL || process.env.SMTP_USER || 'madhusudhanan.yenmin@gmail.com';

export interface EmailAssetConfig {
  logoUrl: string;
  frameUrl: string;
  envelopeUrl: string;
  adminEnvelopeUrl: string;
  btnVisitUrl: string;
  icons: {
    fb: string;
    yt: string;
    x: string;
    linkedin: string;
    insta: string;
    phone: string;
    mail: string;
    globe: string;
  };
  attachments: {
    filename?: string | false;
    path?: string;
    content?: Buffer;
    cid: string;
    contentDisposition: 'inline';
    contentType?: string;
  }[];
  adminAttachments: {
    filename?: string | false;
    path?: string;
    content?: Buffer;
    cid: string;
    contentDisposition: 'inline';
    contentType?: string;
  }[];
  userAttachments: {
    filename?: string | false;
    path?: string;
    content?: Buffer;
    cid: string;
    contentDisposition: 'inline';
    contentType?: string;
  }[];
}

/**
 * Resolves email logo and frame motif assets.
 * Uses CID (Content-ID) inline attachments with `filename: false` and pre-buffered in-memory data
 * so email clients (like Gmail) treat them strictly as embedded design graphics
 * and DO NOT display them as downloadable file attachments under "Attachments · Scanned by Gmail".
 */
export const resolveEmailAssets = (customLogo?: any, customFrame?: any): EmailAssetConfig => {
  const adminAttachments: EmailAssetConfig['adminAttachments'] = [];
  const userAttachments: EmailAssetConfig['userAttachments'] = [];

  const defaultEmailLogoPath = path.join(process.cwd(), 'public', 'images', 'email-logo.png');
  const defaultHeaderLogoPath = path.join(process.cwd(), 'public', 'images', 'header-logo.png');

  // 1. Resolve Logo
  // Load official logo directly from the live HTTPS website URL (https://mountzion-matric.yenmin.in/images/email-logo.png).
  // Because it is loaded via HTTPS, it is NOT attached as a file attachment, which completely prevents
  // Android / Gmail from showing the school logo as a push notification thumbnail on the right side!
  const liveBaseUrl = (process.env.NEXT_PUBLIC_SERVER_URL || 'https://mountzion-matric.yenmin.in').replace(/\/+$/, '');
  let logoUrl = `${liveBaseUrl}/images/email-logo.png`;

  const customLogoUrl = typeof customLogo === 'object' ? customLogo?.url : typeof customLogo === 'string' ? customLogo : null;
  const customLogoFilename = typeof customLogo === 'object' ? customLogo?.filename : null;
  const isCustomLogoSvg = (customLogoUrl && customLogoUrl.toLowerCase().endsWith('.svg')) || (customLogoFilename && customLogoFilename.toLowerCase().endsWith('.svg'));

  if (customLogoUrl && !isCustomLogoSvg && customLogoUrl.startsWith('http')) {
    logoUrl = customLogoUrl;
  }

  // 2. Resolve Envelope Success Image (For User Email only)
  const defaultEnvelopePath = path.join(process.cwd(), 'public', 'images', 'email-envelope-icon.png');
  let envelopeUrl = 'cid:envelopeSuccess';
  if (fs.existsSync(defaultEnvelopePath)) {
    userAttachments.push({
      cid: 'envelopeSuccess',
      content: fs.readFileSync(defaultEnvelopePath),
      contentDisposition: 'inline' as const,
      contentType: 'image/png',
      filename: 'enquiry-success.png',
    });
  } else {
    envelopeUrl = '/images/email-envelope-icon.png';
  }

  // 3. Resolve Admin Envelope Image (Layer 1 icon for Admin Email only)
  const adminEnvelopePath = path.join(process.cwd(), 'public', 'images', 'admin-email-envelope.png');
  let adminEnvelopeUrl = 'cid:adminEnvelope';
  if (fs.existsSync(adminEnvelopePath)) {
    adminAttachments.push({
      cid: 'adminEnvelope',
      content: fs.readFileSync(adminEnvelopePath),
      contentDisposition: 'inline' as const,
      contentType: 'image/png',
      filename: 'admin-envelope.png',
    });
  } else {
    adminEnvelopeUrl = '/images/admin-email-envelope.png';
  }

  // 4. Resolve Social and Contact Icons (For Footer)
  const iconFiles = [
    { name: 'email-icon-fb.png', cid: 'socialFb', key: 'fb' },
    { name: 'email-icon-yt.png', cid: 'socialYt', key: 'yt' },
    { name: 'email-icon-x.png', cid: 'socialX', key: 'x' },
    { name: 'email-icon-linkedin.png', cid: 'socialLinkedin', key: 'linkedin' },
    { name: 'email-icon-insta.png', cid: 'socialInsta', key: 'insta' },
    { name: 'email-icon-phone.png', cid: 'iconPhone', key: 'phone' },
    { name: 'email-icon-mail.png', cid: 'iconMail', key: 'mail' },
    { name: 'email-icon-globe.png', cid: 'iconGlobe', key: 'globe' },
  ];

  const icons: EmailAssetConfig['icons'] = {
    fb: 'cid:socialFb',
    yt: 'cid:socialYt',
    x: 'cid:socialX',
    linkedin: 'cid:socialLinkedin',
    insta: 'cid:socialInsta',
    phone: 'cid:iconPhone',
    mail: 'cid:iconMail',
    globe: 'cid:iconGlobe',
  };

  for (const item of iconFiles) {
    const iconPath = path.join(process.cwd(), 'public', 'images', item.name);
    if (fs.existsSync(iconPath)) {
      const iconItem = {
        cid: item.cid,
        content: fs.readFileSync(iconPath),
        contentDisposition: 'inline' as const,
        contentType: 'image/png',
        filename: item.name,
      };
      userAttachments.push(iconItem);
      adminAttachments.push(iconItem);
    } else {
      (icons as any)[item.key] = '/images/' + item.name;
    }
  }

  // 5. Resolve Button Arrow Badge (For User Email)
  const btnVisitPath = path.join(process.cwd(), 'public', 'images', 'email-btn-visit.png');
  let btnVisitUrl = 'cid:btnVisit';
  if (fs.existsSync(btnVisitPath)) {
    userAttachments.push({
      cid: 'btnVisit',
      content: fs.readFileSync(btnVisitPath),
      contentDisposition: 'inline' as const,
      contentType: 'image/png',
      filename: 'email-btn-visit.png',
    });
  } else {
    btnVisitUrl = '/images/email-btn-visit.png';
  }

  const frameUrl = 'cid:brandFrame';
  const attachments = [...userAttachments];

  return {
    logoUrl,
    frameUrl,
    envelopeUrl,
    adminEnvelopeUrl,
    btnVisitUrl,
    icons,
    attachments,
    adminAttachments,
    userAttachments,
  };
};

export const getLogoConfig = () => resolveEmailAssets();

export interface EnquiryFormData {
  fullName: string;
  phoneNumber: string;
  email: string;
  programOfInterest: string;
  message: string;
  submittedAt?: string;
}

export interface UserEmailConfig {
  subject?: string;
  badgeText?: string;
  title?: string;
  subheading?: string;
  acknowledgementText?: string;
  summaryHeading?: string;
  footerContactText?: string;
  schoolAddress?: string;
}

export interface AdminEmailConfig {
  subject?: string;
  badgeText?: string;
  title?: string;
  introText?: string;
  summaryHeading?: string;
  footerInstructions?: string;
}

export interface SendEmailResponse {
  success: boolean;
  message: string;
  adminEmailSent?: boolean;
  userEmailSent?: boolean;
  error?: string;
}

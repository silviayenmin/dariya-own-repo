'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'

// Social icons matching Figma 32x32 specs
const InstagramIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
)

const YoutubeIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
    <path d="m10 15 5-3-5-3z" fill="currentColor" />
  </svg>
)

const FacebookIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
)

// WhatsApp custom SVG icon matching Figma 32x32 spec
const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
  </svg>
)

export interface FooterProps {
  footerData?: any
}

export interface FooterNavItem {
  label: string
  url: string
  openInNewTab?: boolean
}

export interface FooterColumn {
  title: string
  items: FooterNavItem[]
}

// Design-exact fallback menu columns
const DEFAULT_MENU_COLUMNS: FooterColumn[] = [
  {
    title: 'Product',
    items: [
      { label: 'Features', url: '/#features' },
      { label: 'How it works', url: '/#how-it-works' },
      { label: 'Food Safety', url: '/#food-safety' },
      { label: 'Training', url: '/#training' },
      { label: 'Pricing', url: '/#pricing' },
    ],
  },
  {
    title: 'Solutions',
    items: [
      { label: 'Single outlets', url: '/#single-outlets' },
      { label: 'Small chains', url: '/#small-chains' },
      { label: 'Cloud Kitchens', url: '/#cloud-kitchens' },
      { label: 'Caterers', url: '/#caterers' },
    ],
  },
  {
    title: 'Resources',
    items: [
      { label: 'About Us', url: '/#about' },
      { label: 'Contact Us', url: '/contact' },
      { label: 'Security', url: '/#security' },
      { label: 'Careers', url: '/#careers' },
    ],
  },
]

export const Footer: React.FC<FooterProps> = ({ footerData }) => {
  const [email, setEmail] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [subscribed, setSubscribed] = useState(false)

  // 1. Text & Headings (Admin-first with Figma code fallbacks)
  const heading =
    footerData?.heading ||
    'The profit & reconciliation command centre for Indian restaurants. Your true management P&L'
  const subheading = footerData?.subheading || '— whenever you want to look.'

  // 2. Newsletter Settings
  const newsletterPlaceholder =
    footerData?.newsletter?.placeholder || 'Enter your work email'
  const newsletterButtonText =
    footerData?.newsletter?.buttonText || 'Get Started'
  const consentText =
    footerData?.newsletter?.consentText ||
    'By continuing, you agree to our Privacy Policy.'
  const privacyUrl =
    footerData?.newsletter?.privacyUrl || '/privacy-policy'

  // 3. Navigation Columns (CMS Menu Group if configured, else design fallback)
  const cmsColumns: FooterColumn[] =
    footerData?.menuGroup?.menus?.map((menu: any) => ({
      title: menu.title || 'Navigation',
      items:
        menu.items?.map((item: any) => ({
          label: item.label,
          url:
            item.linkType === 'page' && item.page?.slug
              ? item.page.slug === 'home'
                ? '/'
                : `/${item.page.slug}`
              : item.customUrl || '/',
          openInNewTab: Boolean(item.openInNewTab),
        })) || [],
    })) || []

  const menuColumns: FooterColumn[] = cmsColumns.length > 0 ? cmsColumns : DEFAULT_MENU_COLUMNS

  // 4. Contact Info
  const contactTitle = footerData?.contactInfo?.title || 'Get in Touch'
  const contactEmail = footerData?.contactInfo?.email || 'darya@yourbrand.com'
  const salesEmail = footerData?.contactInfo?.salesEmail || 'daryaos@outlook.com'

  // 5. Social Links
  const instagramUrl = footerData?.socialLinks?.instagram || 'https://instagram.com'
  const youtubeUrl = footerData?.socialLinks?.youtube || 'https://youtube.com'
  const facebookUrl = footerData?.socialLinks?.facebook || 'https://facebook.com'
  const whatsappUrl = footerData?.socialLinks?.whatsapp || 'https://whatsapp.com'

  // 6. Illustration Asset (Original pristine Figma export)
  const illustrationSrc =
    footerData?.illustration?.url || '/images/footer-cafe-scene.png?v=3'

  // 7. Legal & Sub-footer
  const copyright = footerData?.copyright || '© 2026 darya. All rights reserved.'
  const termsUrl = footerData?.termsUrl || '/terms'
  const legalPrivacyUrl = footerData?.privacyUrl || '/privacy-policy'
  const cookiePolicyUrl = footerData?.cookiePolicyUrl || '/cookie-policy'

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setSubscribed(true)
  }

  return (
    <footer className="w-full bg-white pt-6 pb-12 font-sans">
      {/* Outer Centered Frame matching Figma 1440px with 71px padding */}
      <div className="max-w-[1440px] mx-auto px-6 lg:px-[71px]">
        {/* Main Cream Card (Figma Subtract: #FEF9F0, rounded-30px/37px, shadow) */}
        <div
          data-aos="fade-up"
          data-aos-duration="850"
          className="relative bg-[#FEF9F0] rounded-[24px] sm:rounded-[30px] lg:rounded-[37px] shadow-[0px_0px_15.2px_rgba(0,0,0,0.10)] hover:shadow-[0px_10px_35px_rgba(0,0,0,0.12)] transition-shadow duration-500 overflow-hidden flex flex-col lg:h-[698px]"
        >
          
          {/* Desktop-Only Top-Right Subtracted Notch (Figma Rectangle 108: 87px x 275px cutout) */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-0 right-0 w-[87px] h-[275px] bg-white rounded-bl-[30px] z-10 pointer-events-none"
          />

          {/* Desktop-Only Top-Right Social Media Column (Figma Frame 459: 46px x 46px #124B41 pills) */}
          <div className="hidden lg:flex absolute top-[22px] right-[20px] z-20 flex-col gap-[15px]">
            {/* Instagram */}
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-[46px] h-[46px] bg-[#124B41] hover:bg-[#02B28B] text-white rounded-[63px] flex items-center justify-center transition-all duration-200 hover:scale-110 hover:-translate-y-1 active:scale-95 shadow-xs hover:shadow-md hover:shadow-[#02B28B]/30"
            >
              <InstagramIcon className="w-5 h-5 text-white" />
            </a>

            {/* YouTube */}
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="w-[46px] h-[46px] bg-[#124B41] hover:bg-[#02B28B] text-white rounded-[63px] flex items-center justify-center transition-all duration-200 hover:scale-110 hover:-translate-y-1 active:scale-95 shadow-xs hover:shadow-md hover:shadow-[#02B28B]/30"
            >
              <YoutubeIcon className="w-5 h-5 text-white" />
            </a>

            {/* Facebook */}
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="w-[46px] h-[46px] bg-[#124B41] hover:bg-[#02B28B] text-white rounded-[63px] flex items-center justify-center transition-all duration-200 hover:scale-110 hover:-translate-y-1 active:scale-95 shadow-xs hover:shadow-md hover:shadow-[#02B28B]/30"
            >
              <FacebookIcon className="w-5 h-5 text-white" />
            </a>

            {/* WhatsApp */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="w-[46px] h-[46px] bg-[#124B41] hover:bg-[#02B28B] text-white rounded-[63px] flex items-center justify-center transition-all duration-200 hover:scale-110 hover:-translate-y-1 active:scale-95 shadow-xs hover:shadow-md hover:shadow-[#02B28B]/30"
            >
              <WhatsAppIcon className="w-5 h-5 text-white" />
            </a>
          </div>

          {/* Upper Section: Headline (Left) & Newsletter Form (Right) - Figma Frame 460 */}
          <div
            data-aos="fade-up"
            data-aos-duration="800"
            data-aos-delay="100"
            className="pt-8 sm:pt-[44px] lg:pt-[52px] px-6 sm:px-10 lg:pl-[84px] lg:pr-[120px] flex flex-col lg:flex-row lg:items-start justify-between gap-6 lg:gap-[100px] relative z-10"
          >
            {/* Left Frame 183: Headline & Subheadline */}
            <div className="w-full lg:w-[476px] flex flex-col gap-[14px]">
              <h2 className="text-[#124B41] font-normal text-[20px] sm:text-[24px] leading-[150%] sm:leading-[168%] font-sans">
                {heading}
              </h2>
              <p className="text-[#4A4A4A] font-normal text-[15px] sm:text-[16px] leading-[144%] font-sans">
                {subheading}
              </p>
            </div>

            {/* Right Frame 187: Newsletter Input, Privacy Consent & Mobile Socials */}
            <div className="w-full lg:w-[499px] flex flex-col gap-[16px]">
              {/* Frame 184: White Pill Input Bar with Interactive States */}
              <form
                onSubmit={handleSubscribe}
                className="w-full lg:w-[499px] min-h-[56px] sm:min-h-[61px] bg-white rounded-[49px] pl-5 sm:pl-[30px] pr-2.5 sm:pr-[16px] py-2 sm:py-[12px] flex items-center justify-between gap-2 sm:gap-3 shadow-[0px_2px_8px_rgba(0,0,0,0.04)] border border-[#F0EBE0] transition-all duration-300 hover:border-[#124B41]/30 focus-within:border-[#124B41] focus-within:shadow-[0px_4px_16px_rgba(18,75,65,0.08)]"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={newsletterPlaceholder}
                  required
                  className="bg-transparent text-[14px] sm:text-[16px] leading-[23px] text-[#252525] placeholder:text-[#6F6F6F] outline-none flex-1 font-sans min-w-0"
                />
                <button
                  type="submit"
                  className="px-4 sm:px-5 h-[37px] rounded-[29px] bg-[#124B41] hover:bg-[#02B28B] text-white text-[14px] sm:text-[16px] font-normal leading-[23px] flex items-center justify-center shrink-0 transition-all duration-200 active:scale-95 hover:scale-105 shadow-2xs hover:shadow-md hover:shadow-[#02B28B]/20 whitespace-nowrap cursor-pointer"
                >
                  {subscribed ? 'Joined!' : newsletterButtonText}
                </button>
              </form>

              {/* Frame 186: Consent Checkbox */}
              <label className="flex items-center gap-[12px] sm:gap-[14px] px-[6px] sm:px-[12px] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="w-[14px] h-[14px] rounded-[2px] border border-[#C8C8C8] bg-white accent-[#124B41] cursor-pointer shrink-0"
                />
                <span className="text-[12px] leading-[17px] text-[#4A4A4A] font-sans">
                  {consentText.includes('Privacy Policy') ? (
                    <>
                      By continuing, you agree to our{' '}
                      <Link
                        href={privacyUrl}
                        className="underline hover:text-[#124B41]"
                      >
                        Privacy Policy
                      </Link>
                      .
                    </>
                  ) : (
                    consentText
                  )}
                </span>
              </label>

              {/* Mobile / Tablet Horizontal Social Icons Row */}
              <div className="flex lg:hidden items-center gap-3 pt-2">
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-[42px] h-[42px] bg-[#124B41] text-white rounded-full flex items-center justify-center shadow-xs"
                >
                  <InstagramIcon className="w-5 h-5 text-white" />
                </a>
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-[42px] h-[42px] bg-[#124B41] text-white rounded-full flex items-center justify-center shadow-xs"
                >
                  <YoutubeIcon className="w-5 h-5 text-white" />
                </a>
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-[42px] h-[42px] bg-[#124B41] text-white rounded-full flex items-center justify-center shadow-xs"
                >
                  <FacebookIcon className="w-5 h-5 text-white" />
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="w-[42px] h-[42px] bg-[#124B41] text-white rounded-full flex items-center justify-center shadow-xs"
                >
                  <WhatsAppIcon className="w-5 h-5 text-white" />
                </a>
              </div>
            </div>
          </div>

          {/* Middle Section: Navigation Columns on Left + Contact on Right - Figma Frame 192 & Frame 193 */}
          <div
            data-aos="fade-up"
            data-aos-duration="800"
            data-aos-delay="200"
            className="pt-6 sm:pt-8 lg:pt-[44px] pb-6 px-6 sm:px-10 lg:pl-[84px] lg:pr-[120px] flex flex-col lg:flex-row justify-between gap-8 relative z-10"
          >
            {/* Left Frame 192: Navigation Columns (Product, Solutions, Resources) */}
            <div className="flex flex-col sm:flex-row gap-8 sm:gap-10 lg:gap-[65px]">
              {menuColumns.map((col: FooterColumn, cIdx: number) => (
                <div key={`footer-nav-col-${cIdx}`} className="flex flex-col gap-[10px] min-w-[110px]">
                  <h3 className="text-[#5C5C5C] font-medium text-[20px] sm:text-[24px] leading-[35px] font-sans">
                    {col.title}
                  </h3>
                  <ul className="flex flex-col gap-[10px] sm:gap-[12px]">
                    {col.items?.map((item: any, iIdx: number) => (
                      <li key={`footer-link-${cIdx}-${iIdx}`}>
                        <Link
                          href={item.url}
                          target={item.openInNewTab ? '_blank' : undefined}
                          rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                          className="group inline-flex items-center gap-2 text-[15px] sm:text-[16px] leading-[23px] text-[#4A4A4A] hover:text-[#02B28B] transition-all duration-200 hover:translate-x-1.5 font-sans"
                        >
                          <span className="text-[#4A4A4A] group-hover:text-[#02B28B] transition-colors text-sm">•</span>
                          <span>{item.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Right Frame 193: Get in Touch */}
            <div className="flex flex-col gap-[10px] lg:w-[240px]">
              <h3 className="text-[#5C5C5C] font-medium text-[20px] sm:text-[24px] leading-[35px] font-sans">
                {contactTitle}
              </h3>
              <div className="flex flex-col gap-[12px] text-[15px] sm:text-[16px] leading-[23px] text-[#4A4A4A] font-sans">
                <a
                  href={`mailto:${contactEmail}`}
                  className="hover:text-[#02B28B] hover:translate-x-1 transition-all duration-200 break-words inline-block"
                >
                  Email: {contactEmail}
                </a>
                <a
                  href={`mailto:${salesEmail}`}
                  className="hover:text-[#02B28B] hover:translate-x-1 transition-all duration-200 break-words inline-block"
                >
                  Sales: {salesEmail}
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Cafe Street Scene Illustration (Figma: Minimal Teal Café Street Scene 1: 1352px x 254px) */}
          <div className="w-full relative lg:absolute lg:bottom-0 lg:left-0 lg:right-0 z-0 pointer-events-none overflow-hidden rounded-b-[24px] sm:rounded-b-[30px] lg:rounded-b-[37px] h-[190px] sm:h-[220px] lg:h-[254px]">
            <Image
              src={illustrationSrc}
              alt="Dariya Coastal Cafe Street Scene"
              fill
              className="object-cover object-bottom"
              priority
            />
          </div>
        </div>

        {/* Very Bottom Sub-Footer Bar: Copyright & Legal Policies */}
        <div
          data-aos="fade-up"
          data-aos-duration="600"
          data-aos-delay="150"
          className="pt-6 pb-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-[14px] leading-[21px] text-[#4A4A4A] font-sans"
        >
          <p>{copyright}</p>
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center">
            <Link
              href={legalPrivacyUrl}
              className="hover:text-[#124B41] transition-colors"
            >
              Privacy Policy
            </Link>
            <span className="text-gray-400">·</span>
            <Link
              href={termsUrl}
              className="hover:text-[#124B41] transition-colors"
            >
              Terms of Service
            </Link>
            <span className="text-gray-400">·</span>
            <Link
              href={cookiePolicyUrl}
              className="hover:text-[#124B41] transition-colors"
            >
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer

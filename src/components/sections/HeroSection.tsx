'use client'

import React, { useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { PartnerLogos } from './HeroLogos'
import { SectionHeading } from '@/components/ui/SectionHeading'

export interface HeroSectionProps {
  headlineTeal?: string
  headlineDark?: string
  headlineItalic?: string
  ctaText?: string
  ctaUrl?: string
  ctaButton?: {
    text?: string
    linkType?: 'page' | 'custom'
    page?: any
    customUrl?: string
    openInNewTab?: boolean
  }
  tabletImage?: any
  tabletAlt?: string
  description?: string
  userCount?: string
  userSubtext?: string
  avatarImage?: any
  marqueeText?: string
  bannerHeading?: string
  bannerBgImage?: any
  partnerLogos?: Array<{
    name?: string
    logo?: any
  }>
}

/**
 * Helper to safely extract image URL from string or Payload Media relation object
 */
function resolveMediaUrl(media: any, fallback: string): string {
  if (!media) return fallback
  if (typeof media === 'string') {
    return media.startsWith('http') || media.startsWith('/') ? media : fallback
  }
  if (typeof media === 'object' && media.url) {
    return media.url
  }
  return fallback
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  headlineTeal = 'Run and manage',
  headlineDark = 'your restaurant',
  headlineItalic = 'seamlessly.',
  ctaText = 'See How It Works',
  ctaUrl = '#how-it-works',
  ctaButton,
  tabletImage,
  tabletAlt = 'Darya Restaurant Management POS & Orders System',
  description = 'From orders and kitchen operations to inventory, workforce and financial performance, Darya connects every part of your restaurant business in one platform.',
  userCount = '2.3M+',
  userSubtext = 'Trusted to use by millions users\nover 140 countries',
  avatarImage,
  marqueeText = 'MANAGEMENT • ORGANIZE •',
  bannerHeading = 'Collaborating with industry leaders to\ntransform financial services.',
  bannerBgImage,
  partnerLogos,
}) => {
  // Resolve CTA button text and link
  const resolvedCtaText = ctaButton?.text || ctaText || 'See How It Works'
  const resolvedCtaUrl =
    ctaButton?.linkType === 'page' && ctaButton?.page?.slug
      ? `/${ctaButton.page.slug === 'home' ? '' : ctaButton.page.slug}`
      : ctaButton?.customUrl || ctaUrl || '#how-it-works'
  const isExternalCta = ctaButton?.openInNewTab || false

  // Resolve media URLs
  const resolvedTabletImg = resolveMediaUrl(tabletImage, '/images/hero-tablet-mockup.png?v=3')
  const resolvedTabletAlt =
    tabletAlt ||
    (typeof tabletImage === 'object' && tabletImage?.alt) ||
    'Darya Restaurant Management POS & Orders System'
  const resolvedAvatarImg = resolveMediaUrl(avatarImage, '/images/hero-avatars-cluster.png')
  const resolvedBannerBg = resolveMediaUrl(bannerBgImage, '/images/hero-teal-silk-bg.jpg')

  // Ensure banner heading splits into exact two lines matching Figma
  const formattedBannerHeading = useMemo(() => {
    if (!bannerHeading || typeof bannerHeading !== 'string') return ''
    if (bannerHeading.includes('Collaborating with industry leaders to transform financial services.')) {
      return bannerHeading.replace(
        'Collaborating with industry leaders to transform financial services.',
        'Collaborating with industry leaders to\ntransform financial services.',
      )
    }
    return bannerHeading
  }, [bannerHeading])

  // Ensure user subtext splits into exact two lines matching Figma
  const formattedUserSubtext = useMemo(() => {
    if (!userSubtext || typeof userSubtext !== 'string') return ''
    if (userSubtext.includes('Trusted to use by millions users over 140 countries')) {
      return userSubtext.replace(
        'Trusted to use by millions users over 140 countries',
        'Trusted to use by millions users\nover 140 countries',
      )
    }
    return userSubtext
  }, [userSubtext])

  // Parse marquee words from marqueeText prop
  const marqueeKeywords = useMemo(() => {
    if (!marqueeText || typeof marqueeText !== 'string') {
      return ['MANAGEMENT', '•', 'ORGANIZE', '•', 'MANAGEMENT', '•', 'ORGANIZE', '•']
    }
    const words = marqueeText.split(/\s+/).filter(Boolean)
    // Ensure sufficient loop length for seamless infinite animation
    return words.length < 6 ? [...words, ...words, ...words] : words
  }, [marqueeText])

  // Custom or fallback partner logos
  const renderedPartnerLogos = useMemo(() => {
    if (Array.isArray(partnerLogos) && partnerLogos.length > 0) {
      return partnerLogos.map((item, idx) => {
        const logoUrl = resolveMediaUrl(item?.logo, '')
        return {
          name: item?.name || `Partner ${idx + 1}`,
          element: logoUrl ? (
            <Image
              src={logoUrl}
              alt={item?.name || 'Partner Logo'}
              width={100}
              height={28}
              className="h-5 sm:h-6 w-auto object-contain brightness-0 invert"
            />
          ) : (
            <span className="text-white font-bold text-sm tracking-widest uppercase">
              {item?.name}
            </span>
          ),
        }
      })
    }
    return PartnerLogos.map((p) => ({
      name: p.name,
      element: p.svg,
    }))
  }, [partnerLogos])

  return (
    <section className="w-full bg-white font-sans overflow-hidden pt-8 sm:pt-10 lg:pt-[57px] pb-8 sm:pb-12">
      {/* =========================================================================
         1. HERO UPPER SECTION: Headline (Left) - Tablet 3D (Center) - Social (Right)
         Left and Right columns stay cleanly on the white canvas.
         Only the Center Tablet hangs down and overlaps into the teal banner!
         Exact Figma Frame: 1440px max-width, strictly centered with 71px padding
         ========================================================================= */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-[71px] relative z-20">
        {/* Figma Decorative Background: Exact Grid Pattern Asset from Figma */}
        <div className="absolute left-[180px] sm:left-[220px] lg:left-[260px] top-[140px] sm:top-[160px] w-[267px] h-[194px] pointer-events-none -z-10 hidden sm:block">
          <Image
            src="/images/hero-grid-pattern.png"
            alt=""
            width={267}
            height={194}
            priority
            className="object-contain"
          />
        </div>
        <div className="absolute left-[100px] top-[140px] w-[550px] h-[280px] pointer-events-none -z-10 hidden lg:block opacity-30">
          <svg width="550" height="280" viewBox="0 0 550 280" fill="none">
            <path d="M 0 200 C 160 170, 300 90, 520 20" stroke="#CBD5E1" strokeWidth="1.5" />
          </svg>
        </div>

        {/* Responsive Layout:
            - Mobile (<768px): Stacked: 1. Heading & CTA -> 2. Description & Avatars -> 3. Tablet Mockup (overlapping into Teal Banner)
            - Tablet (768px-1023px): 2 columns: Top-Left Heading & CTA, Top-Right Description & Avatars, Bottom-Center Tablet Mockup (overlapping)
            - Desktop (1024px+): Exact 12-column Figma layout (Left: Heading/CTA, Center: Tablet, Right: Description/Avatars)
        */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 md:gap-x-8 md:gap-y-10 lg:gap-0 items-start">
          
          {/* Left Column: Heading via Reusable Common SectionHeading Component & Pill CTA */}
          <div
            data-aos="fade-up"
            data-aos-duration="800"
            className="col-span-1 md:col-span-1 lg:col-span-4 order-1 lg:order-1 flex flex-col items-start lg:pr-2 pb-0 relative z-20"
          >
            <SectionHeading
              titleAs="h1"
              align="left"
              className="!gap-0"
              actionsStyle={{ marginTop: 'clamp(18px, 2.5vw, 30px)' }}
              lines={[
                { text: headlineTeal, color: '#02B28B' },
                { text: headlineDark, color: '#18181B' },
                { text: headlineItalic, color: '#85898F', hasPrefixLine: true },
              ]}
              actions={
                <Link
                  href={resolvedCtaUrl}
                  target={isExternalCta ? '_blank' : undefined}
                  rel={isExternalCta ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center justify-between h-[50px] pl-6 pr-0 rounded-full bg-[#EBF7F5] hover:bg-[#E0F3F0] text-[#05937A] font-medium text-[15px] leading-none transition-all duration-300 active:scale-95 group overflow-hidden shadow-2xs hover:shadow-md hover:shadow-[#02B28B]/20 gap-4"
                >
                  <span className="font-medium text-[#05937A] tracking-tight group-hover:text-[#047D68] transition-colors">{resolvedCtaText}</span>
                  <span className="w-[50px] h-[50px] rounded-full bg-[#05937A] group-hover:bg-[#047D68] text-white flex items-center justify-center transition-all duration-300 group-hover:scale-105 shrink-0">
                    <ArrowUpRight className="w-5 h-5 text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2.4} />
                  </span>
                </Link>
              }
            />
          </div>

          {/* Right Column: Narrative Copy & Social Proof */}
          <div
            data-aos="fade-up"
            data-aos-duration="800"
            data-aos-delay="250"
            className="col-span-1 md:col-span-1 lg:col-span-3 order-2 lg:order-3 flex flex-col items-start relative z-20 pt-0 md:pt-1 lg:pt-[50px] pl-0 lg:pl-3 xl:pl-5 pb-0"
          >
            <p
              className="text-[#4A4A4A] m-0 max-w-full sm:max-w-[320px] lg:max-w-[255px]"
              style={{
                fontFamily: "'Roboto', var(--font-roboto), sans-serif",
                fontWeight: 400,
                fontStyle: 'normal',
                fontSize: '14px',
                lineHeight: '150%',
                letterSpacing: '0%',
              }}
            >
              {description}
            </p>

            {/* Social Proof (Avatar Stack + 2.3M+ Stat) with Interactive Hover */}
            <div className="group flex flex-col items-start mt-4 sm:mt-6 lg:mt-[40px] xl:mt-[46px] ml-0 cursor-default">
              {/* Top Row: Overlapping Avatars + 2.3M+ Counter */}
              <div className="flex items-center gap-2.5">
                <div className="relative w-[72px] h-[32px] shrink-0 transition-transform duration-200 group-hover:scale-105">
                  <Image
                    src={resolvedAvatarImg}
                    alt="Trusted users"
                    fill
                    className="object-contain object-left"
                  />
                </div>
                <span
                  className="text-[#1E1E1E] transition-colors duration-200 group-hover:text-[#02B28B]"
                  style={{
                    fontFamily: "'Roboto', var(--font-roboto), sans-serif",
                    fontWeight: 500,
                    fontStyle: 'normal',
                    fontSize: '24px',
                    lineHeight: '100%',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {userCount}
                </span>
              </div>

              {/* Bottom Row: Subtext directly underneath - EXACTLY 2 LINES matching Figma */}
              <p
                className="text-[#64748B] mt-1.5 text-left m-0 whitespace-pre-line max-w-[210px]"
                style={{
                  fontFamily: "'Roboto', var(--font-roboto), sans-serif",
                  fontWeight: 400,
                  fontStyle: 'normal',
                  fontSize: '12px',
                  lineHeight: '135%',
                  letterSpacing: '0%',
                }}
              >
                {formattedUserSubtext}
              </p>
            </div>
          </div>

          {/* Center Column: 3D POS Tablet Mockup */}
          <div
            data-aos="zoom-in-up"
            data-aos-duration="900"
            data-aos-delay="150"
            className="col-span-1 md:col-span-2 lg:col-span-5 order-3 lg:order-2 flex items-start justify-center relative z-20 pt-2 md:pt-4 lg:pt-0 mt-0"
          >
            {/* Ambient background glow behind tablet */}
            <div className="absolute w-[260px] sm:w-[320px] lg:w-[360px] h-[260px] sm:h-[320px] lg:h-[360px] bg-[#2DD4BF]/15 rounded-full blur-3xl pointer-events-none -z-10" />

            <div className="relative w-[280px] min-[380px]:w-[320px] sm:w-[420px] lg:w-[490px] xl:w-[530px] h-[240px] min-[380px]:h-[280px] sm:h-[370px] lg:h-[430px] xl:h-[465px] -mb-2 sm:-mb-4 lg:mb-0 xl:mb-0 transition-all duration-500 hover:scale-[1.02] hover:-translate-y-1 drop-shadow-xl hover:drop-shadow-2xl cursor-pointer">
              {/* Figma Teal Crosshair Asset */}
              <div
                data-aos="zoom-in"
                data-aos-duration="600"
                data-aos-delay="450"
                className="absolute top-[22px] sm:top-[28px] lg:top-[34px] -right-[8px] sm:-right-[12px] lg:-right-[20px] w-[24px] sm:w-[30px] lg:w-[34px] h-[24px] sm:h-[30px] lg:h-[34px] pointer-events-none select-none z-30"
              >
                <Image
                  src="/images/hero-crosshair.png"
                  alt=""
                  width={34}
                  height={34}
                  priority
                  className="object-contain"
                />
              </div>

              <Image
                src={resolvedTabletImg}
                alt={resolvedTabletAlt}
                fill
                priority
                className="object-contain object-bottom"
              />
            </div>
          </div>

        </div>
      </div>

      {/* =========================================================================
         2. TEAL CURVED HERO BANNER WITH TWO INFINITE MOVING MARQUEES
         Starts comfortably below the left/right content.
         Center tablet stand overlaps right over the top edge and marquee.
         Exact Figma Frame: 1440px max-width, strictly centered with 71px padding
         ========================================================================= */}
      <div
        data-aos="fade-up"
        data-aos-duration="900"
        data-aos-delay="200"
        className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-[71px] relative z-10 -mt-4 sm:-mt-6 lg:-mt-[95px] xl:-mt-[105px]"
      >
        <div className="relative rounded-[24px] sm:rounded-[36px] lg:rounded-[48px] overflow-hidden shadow-2xl transition-all duration-500 hover:shadow-[0_25px_50px_-12px_rgba(9,72,62,0.35)] pt-2 sm:pt-3 pb-6 sm:pb-8 bg-[#09483E]">
          
          {/* Authentic Silk Wavy Teal Texture from Figma */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <Image
              src={resolvedBannerBg}
              alt="Teal silk texture background"
              fill
              priority
              className="object-cover object-center scale-105"
            />
          </div>

          {/* ---------------------------------------------------------------------
             FIRST MOVING ELEMENT: Huge Semi-Transparent Text Ticker Marquee
             --------------------------------------------------------------------- */}
          <div className="relative z-10 w-full overflow-hidden select-none pointer-events-none marquee-pause pt-1 pb-0">
            <div className="animate-marquee-slow flex items-center whitespace-nowrap">
              {/* Loop 1 */}
              <div className="flex items-center shrink-0">
                {marqueeKeywords.map((word, idx) => (
                  <span
                    key={`marquee-1-${idx}`}
                    style={{
                      fontFamily: 'var(--font-ubuntu), Ubuntu, sans-serif',
                      fontWeight: 700,
                      fontSize: word === '•' ? 'clamp(24px, 4vw, 64px)' : 'clamp(42px, 7.5vw, 135.07px)',
                      lineHeight: '110%',
                      letterSpacing: word === '•' ? '0em' : '-0.04em',
                      textTransform: 'uppercase',
                    }}
                    className={`shrink-0 ${
                      word === '•'
                        ? 'text-[#2DD4BF]/40 mx-3 sm:mx-6'
                        : 'text-white/[0.22]'
                    }`}
                  >
                    {word}
                  </span>
                ))}
              </div>

              {/* Loop 2 (Exact duplicate for seamless 50% infinite translation) */}
              <div className="flex items-center shrink-0">
                {marqueeKeywords.map((word, idx) => (
                  <span
                    key={`marquee-2-${idx}`}
                    style={{
                      fontFamily: 'var(--font-ubuntu), Ubuntu, sans-serif',
                      fontWeight: 700,
                      fontSize: word === '•' ? 'clamp(24px, 4vw, 64px)' : 'clamp(42px, 7.5vw, 135.07px)',
                      lineHeight: '110%',
                      letterSpacing: word === '•' ? '0em' : '-0.04em',
                      textTransform: 'uppercase',
                    }}
                    className={`shrink-0 ${
                      word === '•'
                        ? 'text-[#2DD4BF]/40 mx-3 sm:mx-6'
                        : 'text-white/[0.22]'
                    }`}
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* ---------------------------------------------------------------------
             EXACT FIGMA GLOWING DIVIDER LINE (796x1 PNG)
             --------------------------------------------------------------------- */}
          <div
            className="relative z-10 w-full px-4 sm:px-8 lg:px-12 flex justify-center items-center"
            style={{
              marginTop: 'clamp(28px, 4vw, 57.79px)',
              marginBottom: 'clamp(32px, 5vw, 71px)',
            }}
          >
            <div className="w-full max-w-[796px] h-[1px]">
              <Image
                src="/images/hero-divider-line.png"
                alt="Glowing divider line"
                width={796}
                height={1}
                priority
                className="w-full h-[1px] object-cover mx-auto select-none pointer-events-none"
              />
            </div>
          </div>

          {/* ---------------------------------------------------------------------
             CENTER MESSAGE: Collaborating with industry leaders to transform financial services.
             --------------------------------------------------------------------- */}
          <div
            data-aos="fade-up"
            data-aos-duration="750"
            data-aos-delay="300"
            className="relative z-10 w-full px-4 sm:px-8 lg:px-12 flex justify-center items-center"
            style={{ marginBottom: 'clamp(20px, 3vw, 29px)' }}
          >
            <p
              className="text-white text-center m-0 whitespace-pre-line px-2 max-w-[520px] mx-auto"
              style={{
                fontFamily: "'Ubuntu', var(--font-ubuntu), sans-serif",
                fontWeight: 400,
                fontStyle: 'normal',
                fontSize: 'clamp(18px, 2.5vw, 28px)',
                lineHeight: '130%',
                letterSpacing: '-0.04em',
                textAlign: 'center',
              }}
            >
              {formattedBannerHeading}
            </p>
          </div>

          {/* ---------------------------------------------------------------------
             INFINITE MOVING PARTNER LOGOS WITH DYNAMIC CENTER SPOTLIGHT HIGHLIGHT
             As logos move continuously across the screen, whichever logos enter
             the center zone are dynamically illuminated to 100% pure bright white
             via a fixed viewport mask, while fading smoothly towards the edges!
             --------------------------------------------------------------------- */}
          <div
            data-aos="fade-up"
            data-aos-duration="750"
            data-aos-delay="400"
            className="relative z-10 w-full pt-1 pb-1 overflow-hidden marquee-pause"
          >
            {/* Center ambient spotlight glow */}
            <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-[380px] sm:w-[460px] h-[36px] bg-white/[0.08] blur-xl pointer-events-none rounded-full" />

            {/* Moving Marquee with Fixed Viewport Spotlight Mask */}
            <div
              className="w-full overflow-hidden"
              style={{
                maskImage:
                  'linear-gradient(to right, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.35) 12%, rgba(0,0,0,0.65) 26%, rgba(0,0,0,1) 38%, rgba(0,0,0,1) 62%, rgba(0,0,0,0.65) 74%, rgba(0,0,0,0.35) 88%, rgba(0,0,0,0.15) 100%)',
                WebkitMaskImage:
                  'linear-gradient(to right, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.35) 12%, rgba(0,0,0,0.65) 26%, rgba(0,0,0,1) 38%, rgba(0,0,0,1) 62%, rgba(0,0,0,0.65) 74%, rgba(0,0,0,0.35) 88%, rgba(0,0,0,0.15) 100%)',
              }}
            >
              <div className="animate-marquee-logos flex items-center whitespace-nowrap">
                {/* Loop 1 */}
                <div className="flex items-center gap-10 sm:gap-14 lg:gap-16 pr-10 sm:pr-14 lg:pr-16 shrink-0">
                  {renderedPartnerLogos.map((logo, idx) => (
                    <div
                      key={`logo-1-${idx}`}
                      className="flex items-center justify-center shrink-0 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.35)] hover:scale-125 hover:drop-shadow-[0_0_16px_rgba(255,255,255,0.7)] transition-all duration-300 cursor-pointer"
                    >
                      {logo.element}
                    </div>
                  ))}
                </div>

                {/* Loop 2 (Duplicate for seamless infinite 50% translation loop) */}
                <div className="flex items-center gap-10 sm:gap-14 lg:gap-16 pr-10 sm:pr-14 lg:pr-16 shrink-0">
                  {renderedPartnerLogos.map((logo, idx) => (
                    <div
                      key={`logo-2-${idx}`}
                      className="flex items-center justify-center shrink-0 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.35)] hover:scale-125 hover:drop-shadow-[0_0_16px_rgba(255,255,255,0.7)] transition-all duration-300 cursor-pointer"
                    >
                      {logo.element}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default HeroSection

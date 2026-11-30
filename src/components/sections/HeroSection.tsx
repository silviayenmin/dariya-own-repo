'use client'

import React from 'react'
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
  description?: string
  userCount?: string
  userSubtext?: string
  bannerHeading?: string
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  headlineTeal = 'Run and manage',
  headlineDark = 'your restaurant',
  headlineItalic = 'seamlessly.',
  ctaText = 'See How It Works',
  ctaUrl = '#how-it-works',
  description = 'From orders and kitchen operations to inventory, workforce and financial performance, Darya connects every part of your restaurant business in one platform.',
  userCount = '2.3M+',
  userSubtext = 'Trusted to use by millions users over 140 countries',
  bannerHeading = 'Collaborating with industry leaders to transform financial services.',
}) => {
  // Exact words per Figma specs: MANAGEMENT • ORGANIZE •
  const marqueeKeywords = ['MANAGEMENT', '•', 'ORGANIZE', '•', 'MANAGEMENT', '•', 'ORGANIZE', '•']

  return (
    <section className="w-full bg-white font-sans overflow-hidden pt-4 sm:pt-6 pb-8 sm:pb-12">
      {/* =========================================================================
         1. HERO UPPER SECTION: Headline (Left) - Tablet 3D (Center) - Social (Right)
         Left and Right columns stay cleanly on the white canvas.
         Only the Center Tablet hangs down and overlaps into the teal banner!
         ========================================================================= */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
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

        {/* 3-Column Layout: Left (Heading), Center (Tablet Mockup), Right (Copy & Social Proof)
            Figma Vertical Alignment:
            - Left: "Run and manage" starts at top
            - Center: Tablet mockup stands tall (top edge sits slightly higher than heading, -mt-7)
            - Center: Tablet stand overlaps top of teal banner by ~52px (subtle authentic overlap)
            - Right: Paragraph starts level with line 3 of heading (pt-[54px])
            - Right: Avatars & 2.3M+ stat align horizontally with "See How It Works" button
        */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-2 items-start">
          
          {/* Left Column: Heading via Reusable Common SectionHeading Component & Pill CTA */}
          <div className="lg:col-span-4 flex flex-col items-start lg:pr-2 pb-6 lg:pb-[70px] relative z-20">
            <SectionHeading
              titleAs="h1"
              align="left"
              className="!gap-0"
              actionsStyle={{ marginTop: '38px' }}
              lines={[
                { text: headlineTeal, color: '#02B28B' },
                { text: headlineDark, color: '#18181B' },
                { text: headlineItalic, color: '#52525B', hasPrefixLine: true },
              ]}
              actions={
                <Link
                  href={ctaUrl}
                  className="inline-flex items-center gap-3.5 pl-6 pr-2 py-2 rounded-full bg-[#EBF5F2] hover:bg-[#E0EFEA] text-[#124B41] font-medium text-[14px] sm:text-[15px] transition-all duration-200 active:scale-95 group shadow-2xs"
                >
                  <span>{ctaText}</span>
                  <span className="w-8 h-8 rounded-full bg-[#02B28B] group-hover:bg-[#009B77] text-white flex items-center justify-center transition-transform group-hover:scale-105 shadow-2xs">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </Link>
              }
            />
          </div>

          {/* Center Column: 3D POS Tablet Mockup
              Exact Figma Specs:
              - Reduced dimensions to match 50% banner width (~530px desktop)
              - Positioned higher with top edge slightly above the heading (-mt-7)
              - Authentic subtle ~52px overlap into the curved teal banner (stand rests over marquee)
              - Teal Crosshair (+) sits right at top-right corner of tablet bezel
          */}
          <div className="lg:col-span-5 flex items-start justify-center relative z-10 pt-0 -mt-2 sm:-mt-4 lg:-mt-7">
            {/* Ambient background glow behind tablet */}
            <div className="absolute w-[360px] h-[360px] bg-[#2DD4BF]/15 rounded-full blur-3xl pointer-events-none -z-10" />

            <div className="relative w-[320px] sm:w-[420px] lg:w-[490px] xl:w-[530px] h-[280px] sm:h-[370px] lg:h-[430px] xl:h-[465px] lg:-mb-[52px] xl:-mb-[56px] transition-transform duration-300 hover:scale-[1.01] drop-shadow-xl">
              {/* Figma Teal Crosshair Asset - positioned right at the top-right corner of the tablet bezel */}
              <div className="absolute top-[28px] sm:top-[34px] -right-[12px] sm:-right-[16px] lg:-right-[20px] w-[30px] sm:w-[34px] h-[30px] sm:h-[34px] pointer-events-none select-none z-30">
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
                src="/images/hero-tablet-mockup.png?v=3"
                alt="Darya Restaurant Management POS & Orders System"
                fill
                priority
                className="object-contain object-bottom"
              />
            </div>
          </div>

          {/* Right Column: Narrative Copy & Social Proof
              Exact Figma specs:
              - Top of paragraph aligns with heading line 3 (pt-[54px])
              - Max-width 290px for 4 clean balanced lines
              - Avatars + 2.3M+ stat aligned horizontally with left CTA button
              - Subtle 14px indent relative to paragraph
              - Clean 48px gap to teal banner */}
          <div
            className="lg:col-span-3 flex flex-col items-start relative z-20 pt-0 lg:pt-[54px]"
            style={{
              paddingLeft: '24px',
              paddingBottom: '48px',
            }}
          >
            <p
              className="text-[#4A4A4A] m-0"
              style={{
                fontFamily: "'Roboto', var(--font-roboto), sans-serif",
                fontWeight: 400,
                fontStyle: 'normal',
                fontSize: '14px',
                lineHeight: '150%',
                letterSpacing: '0%',
                maxWidth: '290px',
              }}
            >
              {description}
            </p>

            {/* Social Proof (Avatar Stack + 2.3M+ Stat)
                Exact Figma specs:
                - 44px vertical space below paragraph
                - 14px horizontal indent
                - 24px bold user counter with overlapping avatar cluster
                - Clean 2-line subtitle directly below */}
            <div
              className="flex flex-col items-start"
              style={{
                marginTop: '44px',
                marginLeft: '14px',
              }}
            >
              {/* Top Row: Overlapping Avatars + 2.3M+ Counter */}
              <div className="flex items-center gap-2.5">
                <div className="relative w-[72px] h-[32px] shrink-0">
                  <Image
                    src="/images/hero-avatars-cluster.png"
                    alt="Trusted users"
                    fill
                    className="object-contain object-left"
                  />
                </div>
                <span
                  className="text-[#1E1E1E]"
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

              {/* Bottom Row: Subtext directly underneath (4px offset) */}
              <p
                className="text-[#64748B] mt-2 text-left m-0"
                style={{
                  fontFamily: "'Roboto', var(--font-roboto), sans-serif",
                  fontWeight: 400,
                  fontStyle: 'normal',
                  fontSize: '12px',
                  lineHeight: '130%',
                  letterSpacing: '0%',
                  marginLeft: '4px',
                }}
              >
                Trusted to use by millions users
                <br />
                over 140 countries
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* =========================================================================
         2. TEAL CURVED HERO BANNER WITH TWO INFINITE MOVING MARQUEES
         Starts comfortably below the left/right content.
         Center tablet stand overlaps right over the top edge and marquee.
         ========================================================================= */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="relative rounded-[32px] sm:rounded-[40px] lg:rounded-[48px] overflow-hidden shadow-2xl pt-2 sm:pt-3 pb-6 sm:pb-8 bg-[#09483E]">
          
          {/* Authentic Silk Wavy Teal Texture from Figma - Vibrant & luminous */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <Image
              src="/images/hero-teal-silk-bg.jpg"
              alt="Teal silk texture background"
              fill
              priority
              className="object-cover object-center scale-105"
            />
          </div>

          {/* ---------------------------------------------------------------------
             FIRST MOVING ELEMENT: Huge Semi-Transparent Text Ticker Marquee
             Typography: Ubuntu Bold 700, 135.07px, 110% line-height, -4% tracking
             Positioned right near the top so the tablet stand rests over the middle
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
                      fontSize: word === '•' ? 'clamp(32px, 5vw, 64px)' : 'clamp(54px, 8.8vw, 135.07px)',
                      lineHeight: '110%',
                      letterSpacing: word === '•' ? '0em' : '-0.04em',
                      textTransform: 'uppercase',
                    }}
                    className={`shrink-0 ${
                      word === '•'
                        ? 'text-[#2DD4BF]/40 mx-4 sm:mx-6'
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
                      fontSize: word === '•' ? 'clamp(32px, 5vw, 64px)' : 'clamp(54px, 8.8vw, 135.07px)',
                      lineHeight: '110%',
                      letterSpacing: word === '•' ? '0em' : '-0.04em',
                      textTransform: 'uppercase',
                    }}
                    className={`shrink-0 ${
                      word === '•'
                        ? 'text-[#2DD4BF]/40 mx-4 sm:mx-6'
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
             Exact Figma specs: 57.79px space from marquee text above, 71px space to text below
             --------------------------------------------------------------------- */}
          <div
            className="relative z-10 w-full px-6 sm:px-12 flex justify-center items-center"
            style={{
              marginTop: '57.79px',
              marginBottom: '71px',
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
             Exact Figma specs: Ubuntu 400, 28px, line-height 130%, letter-spacing -4%
             Strictly centered horizontally, exact 29px gap to partner logos below
             --------------------------------------------------------------------- */}
          <div
            className="relative z-10 w-full px-6 sm:px-12 flex justify-center items-center"
            style={{ marginBottom: '29px' }}
          >
            <p
              className="text-white text-center m-0"
              style={{
                fontFamily: "'Ubuntu', var(--font-ubuntu), sans-serif",
                fontWeight: 400,
                fontStyle: 'normal',
                fontSize: '28px',
                lineHeight: '130%',
                letterSpacing: '-0.04em',
                textAlign: 'center',
              }}
            >
              Collaborating with industry leaders to
              <br className="hidden sm:inline" /> transform financial services.
            </p>
          </div>

          {/* ---------------------------------------------------------------------
             SECOND MOVING ELEMENT: Infinite Partner Logos Marquee
             Pure bright white logos over the silk background - clean, no dark bar
             --------------------------------------------------------------------- */}
          <div className="relative z-10 w-full overflow-hidden marquee-pause pt-0 pb-1">
            <div className="animate-marquee-logos flex items-center whitespace-nowrap">
              {/* Loop Set 1 */}
              <div className="flex items-center gap-12 sm:gap-16 pr-12 sm:pr-16 shrink-0">
                {PartnerLogos.map((logo, idx) => (
                  <div
                    key={`logo-1-${idx}`}
                    className="flex items-center justify-center shrink-0 hover:opacity-100 transition-opacity duration-200"
                  >
                    {logo.svg}
                  </div>
                ))}
              </div>

              {/* Loop Set 2 (Exact duplicate for seamless 50% infinite translation) */}
              <div className="flex items-center gap-12 sm:gap-16 pr-12 sm:pr-16 shrink-0">
                {PartnerLogos.map((logo, idx) => (
                  <div
                    key={`logo-2-${idx}`}
                    className="flex items-center justify-center shrink-0 hover:opacity-100 transition-opacity duration-200"
                  >
                    {logo.svg}
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default HeroSection

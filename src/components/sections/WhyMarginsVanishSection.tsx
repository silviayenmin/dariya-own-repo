'use client'

import React from 'react'
import Image from 'next/image'
import { AnimatedLeakageChart } from './AnimatedLeakageChart'
import { InteractiveLeakageAccordion } from './InteractiveLeakageAccordion'

export interface WhyMarginsVanishSectionProps {
  badgeText?: string
  headlineMain?: string
  headlineHighlight?: string
  headlineEnd?: string
  narrativeText?: string

  card1Number?: string
  card1Title?: string
  card1Subtitle?: string
  card1ChartLabel?: string

  card2Number?: string
  card2Title?: string
  card2Subtitle?: string
  card2PillTitle?: string
  card2PillSubtitle?: string

  card3Number?: string
  card3Title?: string
  card3Subtitle?: string
  card3StatValue?: string
  card3StatLabel?: string
}

/** Renders the watermarked numeric index alongside a card heading and subtitle with a 22px gap. */
const WatermarkCardHeader: React.FC<{
  number: string
  title: string
  subtitle: string
  numberMarginClass?: string
  titleClassName?: string
  subtitleClassName?: string
}> = ({
  number,
  title,
  subtitle,
  numberMarginClass = '-ml-[44px] sm:-ml-[52px] lg:-ml-[56px]',
  titleClassName = 'text-[22px] leading-tight mb-2',
  subtitleClassName = 'leading-[145%] mb-0',
}) => (
  <div className="flex items-start gap-[22px]">
    <span
      className={`select-none font-bold text-[72px] sm:text-[84px] leading-none shrink-0 pointer-events-none -mt-2 ${numberMarginClass}`}
      style={{
        fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
        WebkitTextStroke: '1.5px rgba(2, 178, 139, 0.22)',
        WebkitTextFillColor: 'transparent',
      }}
    >
      {number}
    </span>

    <div className="relative z-10 min-w-0 flex-1">
      <h3
        className={`text-[#18181B] font-medium ${titleClassName}`}
        style={{
          fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
          fontWeight: 500,
        }}
      >
        {title}
      </h3>

      <p
        className={`text-[#52525B] font-normal text-[14px] ${subtitleClassName}`}
        style={{
          fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
          fontWeight: 400,
        }}
      >
        {subtitle.includes('aggregator commission ') ? (
          <>
            {subtitle.split('aggregator commission ')[0]}aggregator
            <br className="hidden sm:inline" /> commission{' '}
            {subtitle.split('aggregator commission ')[1]}
          </>
        ) : (
          subtitle
        )}
      </p>
    </div>
  </div>
)

export const WhyMarginsVanishSection: React.FC<WhyMarginsVanishSectionProps> = ({
  badgeText = 'Why margins vanish',
  headlineMain = "You're not short on software. You're short on",
  headlineHighlight = 'one trustworthy',
  headlineEnd = 'number.',
  narrativeText = 'A single outlet already runs a POS, a Swiggy dashboard, a Zomato dashboard, WhatsApp groups, and a once-a-month accountant. None of them agree and none of them answer the three questions an owner asks every day.',

  card1Number = '01',
  card1Title = 'Am I making money?',
  card1Subtitle = 'Food cost drifts to 35%, labour creeps past plan and the coarse monthly number never shows you which.',
  card1ChartLabel = 'Recoverable leakage per outlet, per month, for a restaurant doing meaningful volume.',

  card2Number = '02',
  card2Title = 'Where am I losing it?',
  card2Subtitle = 'Portion creep, wastage, stale recipe costs and aggregator commission all leak quietly, invisible in a statutory P&L.',
  card2PillTitle = 'Portion + Waste',
  card2PillSubtitle = 'Recipe costs & aggregator commissions',

  card3Number = '03',
  card3Title = 'What do I do about it?',
  card3Subtitle = "You can't act on a number you can't see until the accountant delivers it. DaryaOS puts it in your hands, on demand.",
  card3StatValue = '18% GST',
  card3StatLabel = 'On commission with no input credit on the 5% scheme, plus 194-O TDS unclaimed and 9(5) sales taxed twice.',
}) => {
  return (
    <section className="w-full bg-[#EBF7F5] font-sans py-16 sm:py-20 lg:py-24 relative overflow-hidden">
      {/* Background soft ambient gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#EBF7F5] via-[#F2FAF8] to-white pointer-events-none -z-10" />

      {/* Centered 1440px Canvas Frame */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-[71px]">

        {/* =========================================================================
           1. SECTION HEADER: Badge + Headline (Left) & Narrative Context (Right)
           ========================================================================= */}
        <div
          data-aos="fade-up"
          data-aos-duration="800"
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-12 mb-12 sm:mb-14 lg:mb-16"
        >
          {/* Left: Eyebrow Pill + Exact Poppins 46px Headline */}
          <div className="flex flex-col items-start max-w-2xl">
            {badgeText && (
              <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/80 border border-[#02B28B]/20 mb-4 sm:mb-6 shadow-2xs hover:scale-105 transition-transform cursor-default">
                <span className="text-[#02B28B] text-[13px] sm:text-[14px] font-medium tracking-tight">
                  {badgeText}
                </span>
              </div>
            )}

            <h2
              className="text-[#18181B] m-0 text-left"
              style={{
                fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
                fontSize: 'clamp(28px, 4vw, 46px)',
                lineHeight: '125%',
                letterSpacing: '-0.02em',
              }}
            >
              <span className="block font-medium text-[#18181B]">
                {headlineMain}
              </span>
              <span className="block font-medium text-[#18181B]">
                <span
                  className="text-[#02B28B] font-light mr-2 sm:mr-2.5"
                  style={{ fontWeight: 300, color: '#02B28B' }}
                >
                  {headlineHighlight}
                </span>
                <span style={{ fontWeight: 500, color: '#18181B' }}>
                  {headlineEnd}
                </span>
              </span>
            </h2>
          </div>

          {/* Right: Narrative Description Copy */}
          <div className="lg:max-w-[380px] xl:max-w-[420px] pb-1">
            <p
              className="text-[#52525B] text-[14px] sm:text-[15px] leading-[160%] font-normal m-0"
              style={{ fontFamily: "'Roboto', var(--font-roboto), sans-serif" }}
            >
              {narrativeText}
            </p>
          </div>
        </div>

        {/* =========================================================================
           2. BENTO CARDS GRID (Card 01 & Card 02 Top Row, Card 03 Full Width Bottom)
           ========================================================================= */}
        <div className="flex flex-col gap-6 sm:gap-8">

          {/* Top Row: Card 01 & Card 02 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-stretch">

            {/* ---------------------------------------------------------------------
               CARD 01: Am I making money? (Area Line Chart)
               --------------------------------------------------------------------- */}
            <div
              data-aos="fade-up"
              data-aos-duration="800"
              data-aos-delay="150"
              className="relative bg-white rounded-[24px] sm:rounded-[30px] p-5 sm:p-6 lg:p-7 shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-[#02B28B]/10 hover:border-[#02B28B]/25 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col gap-[36px] overflow-hidden"
            >
              {/* Header row with Faded Watermark 01 + Title & Subtitle */}
              <WatermarkCardHeader
                number={card1Number}
                title={card1Title}
                subtitle={card1Subtitle}
              />

              {/* Inner Light Mint Container with Animated Area Line Graph */}
              <AnimatedLeakageChart label={card1ChartLabel} />
            </div>

            {/* ---------------------------------------------------------------------
               CARD 02: Where am I losing it? (Portion, Wastage & Dark Teal Pill)
               --------------------------------------------------------------------- */}
            <div
              data-aos="fade-up"
              data-aos-duration="800"
              data-aos-delay="250"
              className="relative bg-white rounded-[24px] sm:rounded-[30px] p-5 sm:p-6 lg:p-7 shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-[#02B28B]/10 hover:border-[#02B28B]/25 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col gap-[48px] overflow-hidden"
            >
              {/* Header row with Faded Watermark 02 + Title & Subtitle */}
              <WatermarkCardHeader
                number={card2Number}
                title={card2Title}
                subtitle={card2Subtitle}
              />

              {/* Interactive Leakage Accordion (Figma Image 1 Pixel Perfect) */}
              <InteractiveLeakageAccordion
                pillTitle={card2PillTitle}
                pillSubtitle={card2PillSubtitle}
              />
            </div>

          </div>

          {/* ---------------------------------------------------------------------
             BOTTOM CARD 03: What do I do about it? (Full Width Bento with Visual)
             --------------------------------------------------------------------- */}
          <div
            data-aos="fade-up"
            data-aos-duration="850"
            data-aos-delay="300"
            className="relative bg-white rounded-[24px] sm:rounded-[32px] shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-[#02B28B]/10 hover:border-[#02B28B]/25 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">

              {/* Left Column (Text Copy & GST Stat) */}
              <div className="col-span-1 lg:col-span-7 p-6 sm:p-8 lg:px-12 lg:pb-12 lg:pt-[43px] flex flex-col gap-10 sm:gap-14 lg:gap-[100px] relative z-10">
                <WatermarkCardHeader
                  number={card3Number}
                  title={card3Title}
                  subtitle={card3Subtitle}
                  numberMarginClass="-ml-[48px] sm:-ml-[60px] lg:-ml-[76px]"
                  titleClassName="text-[22px] leading-[130%] mb-2.5"
                  subtitleClassName="leading-[155%] max-w-[560px] mb-0"
                />

                {/* Bottom Stat: Avatars + 18% GST */}
                <div className="flex flex-col items-start gap-2 pt-4 border-t border-slate-100">
                  <div className="relative w-[102px] h-[36px] shrink-0">
                    <Image
                      src="/images/why-margins-avatars.png"
                      alt="Restaurant partners"
                      fill
                      className="object-contain object-left"
                    />
                  </div>

                  <div className="mt-1">
                    <span
                      className="text-[#18181B] text-[24px] font-normal tracking-tight block"
                      style={{
                        fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
                        fontWeight: 400,
                      }}
                    >
                      {card3StatValue}
                    </span>
                    <p
                      className="text-[#64748B] text-[14px] font-normal leading-[145%] max-w-[500px] mt-1 m-0"
                      style={{
                        fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
                        fontWeight: 400,
                      }}
                    >
                      {card3StatLabel}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Gradient BG + 3D Ribbon + Woman Cutout Foreground */}
              <div className="col-span-1 lg:col-span-5 relative min-h-[280px] sm:min-h-[360px] lg:min-h-full flex items-end justify-center lg:justify-end overflow-hidden pt-6 sm:pt-8 lg:pt-[43px]">
                {/* Mint-Teal Gradient Background */}
                <Image
                  src="/images/why-margins-bg-gradient.png"
                  alt=""
                  fill
                  priority
                  className="object-cover object-left pointer-events-none select-none"
                />

                {/* 3D Green Ribbed Ribbon Background */}
                <Image
                  src="/images/why-margins-ribbon.png"
                  alt=""
                  fill
                  priority
                  className="object-cover object-right pointer-events-none select-none"
                  style={{
                    maskImage: 'linear-gradient(to right, transparent 0%, black 22%)',
                    WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 22%)',
                  }}
                />

                {/* Foreground Woman Cutout */}
                <Image
                  src="/images/why-margins-woman-cutout.png"
                  alt="DaryaOS Restaurant Analytics"
                  width={401}
                  height={437}
                  priority
                  className="relative z-10 w-[82%] sm:w-[70%] lg:w-[88%] max-w-[375px] h-auto object-contain object-bottom lg:pr-4"
                />
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  )
}

export default WhyMarginsVanishSection

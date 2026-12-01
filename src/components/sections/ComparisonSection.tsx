'use client'

import React from 'react'
import { Check } from 'lucide-react'
import { SectionHeader } from '@/components/common/SectionHeader'

export interface ComparisonItem {
  text: string
}

export interface ComparisonSectionProps {
  badgeText?: string
  headlineMain?: string
  headlineHighlight?: string
  headlineEnd?: string
  oldWaySubtitle?: string
  oldWayTitle?: string
  oldWayItems?: ComparisonItem[]
  newWaySubtitle?: string
  newWayTitle?: string
  newWayItems?: ComparisonItem[]
}

const DEFAULT_OLD_WAY_ITEMS: ComparisonItem[] = [
  { text: 'One net figure, weeks after the month closes' },
  { text: 'No breakdown by dish, channel or outlet' },
  { text: 'Aggregator payouts never truly reconciled' },
  { text: 'Statutory view only food cost from purchases, not consumption' },
  { text: 'You wait for it on their schedule' },
]

const DEFAULT_NEW_WAY_ITEMS: ComparisonItem[] = [
  { text: 'A full management P&L, the moment you import' },
  { text: 'Sliced by dish, by channel, by outlet' },
  { text: 'Every Swiggy & Zomato payout matched, shortfalls flagged' },
  { text: 'True consumption-based food cost, with wastage exposed' },
  { text: 'Self-service: pull it whenever you want to look' },
]

export const ComparisonSection: React.FC<ComparisonSectionProps> = ({
  badgeText = "Why it's different",
  headlineMain = 'Same raw data. A completely',
  headlineHighlight = 'different',
  headlineEnd = 'answer.',
  oldWaySubtitle = 'THE OLD WAY',
  oldWayTitle = 'What your accountant gives you',
  oldWayItems = DEFAULT_OLD_WAY_ITEMS,
  newWaySubtitle = 'THE DARYAOS WAY',
  newWayTitle = 'What DaryaOS gives you',
  newWayItems = DEFAULT_NEW_WAY_ITEMS,
}) => {
  const resolvedOldItems =
    Array.isArray(oldWayItems) && oldWayItems.length > 0 ? oldWayItems : DEFAULT_OLD_WAY_ITEMS
  const resolvedNewItems =
    Array.isArray(newWayItems) && newWayItems.length > 0 ? newWayItems : DEFAULT_NEW_WAY_ITEMS

  return (
    <section className="w-full bg-white font-sans py-12 sm:py-16 md:py-20 lg:py-24">
      {/* Centered Container matching Figma 1440px and 71px padding */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-[71px]">
        
        {/* =========================================================================
           1. REUSABLE COMMON SECTION HEADER (Eyebrow Badge & 2-Line Headline)
           ========================================================================= */}
        <SectionHeader
          badge={badgeText}
          line1={headlineMain}
          highlight={headlineHighlight}
          line2End={headlineEnd}
          dataAos="fade-up"
          dataAosDuration={800}
        />

        {/* =========================================================================
           2. DUAL-CARD COMPARISON CONTAINER (Figma Outer Soft Card & Mint Card)
           ========================================================================= */}
        <div
          data-aos="fade-up"
          data-aos-duration="850"
          data-aos-delay="150"
          className="w-full bg-[#F8F9FA] rounded-[20px] sm:rounded-[28px] lg:rounded-[32px] p-4 sm:p-7 md:p-8 lg:p-12 transition-shadow duration-300 hover:shadow-lg hover:shadow-black/[0.03]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-10 items-stretch">
            
            {/* ---------------------------------------------------------------------
               LEFT CARD: THE OLD WAY (What your accountant gives you)
               --------------------------------------------------------------------- */}
            <div
              data-aos="fade-up"
              data-aos-duration="750"
              data-aos-delay="250"
              className="flex flex-col justify-start p-3 sm:p-5 lg:p-6 rounded-[20px] transition-all duration-300 hover:bg-white/50"
            >
              {/* Category Subtitle */}
              <span className="text-[11px] sm:text-[12px] font-semibold tracking-[0.12em] text-[#4A4A4A] uppercase mb-2.5 sm:mb-3">
                {oldWaySubtitle}
              </span>

              {/* Card Title: Exact Figma specs (Poppins 500 Medium 32px on desktop, clamped on mobile) */}
              <h3
                className="text-[#18181B] tracking-tight mb-6 sm:mb-8 lg:mb-10 text-[22px] sm:text-[26px] lg:text-[32px]"
                style={{
                  fontFamily: "'Poppins', var(--font-poppins), sans-serif",
                  fontWeight: 500,
                  lineHeight: '130%',
                }}
              >
                {oldWayTitle}
              </h3>

              {/* List of Pain Points / Limitations with subtle gray checkmarks & interactive hover */}
              <ul className="space-y-2 sm:space-y-2.5 lg:space-y-3 m-0 p-0 list-none">
                {resolvedOldItems.map((item, index) => (
                  <li
                    key={`old-item-${index}`}
                    className="group flex items-start gap-3 sm:gap-3.5 lg:gap-4 p-2.5 -mx-2.5 rounded-xl transition-all duration-200 hover:bg-white/80 hover:translate-x-1 cursor-default"
                  >
                    <span className="shrink-0 mt-0.5 text-[#9CA3AF] transition-transform duration-200 group-hover:scale-110 group-hover:text-[#6B7280]">
                      <Check className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.8} />
                    </span>
                    <span
                      className="text-[#52525B] leading-[150%] transition-colors duration-200 group-hover:text-[#18181B]"
                      style={{
                        fontFamily: "'Poppins', var(--font-poppins), sans-serif",
                        fontWeight: 400,
                        fontStyle: 'normal',
                        fontSize: '14px',
                      }}
                    >
                      {item.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* ---------------------------------------------------------------------
               RIGHT CARD: THE DARYAOS WAY (What DaryaOS gives you)
               Figma Pastel Mint Green Container with Vibrant Teal Highlights & Hover Elevation
               --------------------------------------------------------------------- */}
            <div
              data-aos="fade-up"
              data-aos-duration="750"
              data-aos-delay="350"
              className="bg-[#DFF3EB] rounded-[18px] sm:rounded-[22px] lg:rounded-[24px] p-5 sm:p-7 md:p-8 lg:p-10 flex flex-col justify-start transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_32px_-8px_rgba(2,178,139,0.18)] hover:bg-[#D9EFE6] border border-transparent hover:border-[#02B28B]/25"
            >
              {/* Category Subtitle */}
              <span className="text-[11px] sm:text-[12px] font-semibold tracking-[0.12em] text-[#4A4A4A] uppercase mb-2.5 sm:mb-3">
                {newWaySubtitle}
              </span>

              {/* Card Title: Exact Figma specs (Poppins 500 Medium 32px on desktop, clamped on mobile) */}
              <h3
                className="text-[#18181B] tracking-tight mb-6 sm:mb-8 lg:mb-10 text-[22px] sm:text-[26px] lg:text-[32px]"
                style={{
                  fontFamily: "'Poppins', var(--font-poppins), sans-serif",
                  fontWeight: 500,
                  lineHeight: '130%',
                }}
              >
                {newWayTitle}
              </h3>

              {/* List of DaryaOS Benefits with vibrant green checkmarks & interactive hover */}
              <ul className="space-y-2 sm:space-y-2.5 lg:space-y-3 m-0 p-0 list-none">
                {resolvedNewItems.map((item, index) => (
                  <li
                    key={`new-item-${index}`}
                    className="group flex items-start gap-3 sm:gap-3.5 lg:gap-4 p-2.5 -mx-2.5 rounded-xl transition-all duration-200 hover:bg-white/70 hover:translate-x-1.5 cursor-default"
                  >
                    <span className="shrink-0 mt-0.5 text-[#02B28B] transition-transform duration-200 group-hover:scale-125">
                      <Check className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2.4} />
                    </span>
                    <span
                      className="text-[#18181B] leading-[150%] transition-colors duration-200 group-hover:text-[#044A3D]"
                      style={{
                        fontFamily: "'Poppins', var(--font-poppins), sans-serif",
                        fontWeight: 400,
                        fontStyle: 'normal',
                        fontSize: '14px',
                      }}
                    >
                      {item.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>

      </div>
    </section>
  )
}

export default ComparisonSection

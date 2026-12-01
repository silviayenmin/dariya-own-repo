'use client'

import React from 'react'

export interface HeadingSegment {
  text: string
  highlight?: boolean // If true: Poppins 300 Light #02B28B; If false: Poppins 500 Medium #18181B
  color?: string
  weight?: 300 | 400 | 500 | 600 | 700
}

export type LineInput = string | HeadingSegment[]

export interface SectionHeaderProps {
  /**
   * Eyebrow pill badge text (e.g. "Why it's different")
   */
  badge?: string
  badgeClassName?: string

  /**
   * Convenient 2-line API:
   * Line 1: Black text (Poppins 500 Medium 46px)
   * Highlight: Green text (Poppins 300 Light 46px #02B28B)
   * Line 2 End: Black text (Poppins 500 Medium 46px)
   */
  line1?: string
  highlight?: string
  line2End?: string

  /**
   * Flexible lines array for 1, 2, or multi-line headings
   */
  lines?: LineInput[]

  /**
   * Single title fallback with optional highlight phrase
   */
  title?: string

  /**
   * Optional explanatory description below headline
   */
  description?: string
  descriptionClassName?: string

  /**
   * Text alignment: 'center' | 'left' | 'right' (default: 'center')
   */
  align?: 'center' | 'left' | 'right'

  /**
   * HTML tag for SEO: h1, h2, or h3 (default: 'h2')
   */
  titleAs?: 'h1' | 'h2' | 'h3'

  /**
   * Optional wrapper container className
   */
  className?: string

  /**
   * AOS Scroll Animation attributes
   */
  dataAos?: string
  dataAosDuration?: number | string
  dataAosDelay?: number | string
}

/**
 * SectionHeader
 * Reusable common section heading component matching exact Figma typography specs:
 * - Black text: Poppins, Weight 500 (Medium), Size 46px, Color #18181B
 * - Green text: Poppins, Weight 300 (Light), Size 46px, Color #02B28B
 * - Eyebrow pill: #EBF7F5 background, #02B28B text
 */
export const SectionHeader: React.FC<SectionHeaderProps> = ({
  badge,
  badgeClassName = '',
  line1,
  highlight,
  line2End,
  lines,
  title,
  description,
  descriptionClassName = '',
  align = 'center',
  titleAs = 'h2',
  className = '',
  dataAos = 'fade-up',
  dataAosDuration = 800,
  dataAosDelay,
}) => {
  const HeadingTag = titleAs

  const alignStyles = {
    center: 'items-center text-center',
    left: 'items-start text-left',
    right: 'items-end text-right',
  }[align]

  // Shared responsive typography styling
  const fontStyleBase: React.CSSProperties = {
    fontFamily: "var(--font-poppins), 'Poppins', sans-serif",
    fontSize: 'clamp(28px, 4vw, 46px)',
    lineHeight: '125%',
    letterSpacing: '-0.02em',
  }

  // Render lines based on provided props
  const renderHeadingLines = () => {
    // 1. If explicit lines array is provided
    if (lines && lines.length > 0) {
      return lines.map((line, lineIdx) => {
        if (typeof line === 'string') {
          return (
            <span
              key={`line-${lineIdx}`}
              className="block font-medium text-[#18181B]"
              style={{ fontWeight: 500 }}
            >
              {line}
            </span>
          )
        }

        // Array of segments within a single line
        return (
          <span key={`line-${lineIdx}`} className="block">
            {line.map((seg, segIdx) => {
              const isHighlight = seg.highlight
              return (
                <span
                  key={`seg-${lineIdx}-${segIdx}`}
                  className={
                    isHighlight
                      ? 'text-[#02B28B] font-light mr-2 sm:mr-2.5'
                      : 'text-[#18181B] font-medium'
                  }
                  style={{
                    fontWeight: seg.weight ?? (isHighlight ? 300 : 500),
                    color: seg.color ?? (isHighlight ? '#02B28B' : '#18181B'),
                  }}
                >
                  {seg.text}
                </span>
              )
            })}
          </span>
        )
      })
    }

    // 2. Convenient 2-line pattern (e.g. Comparison Section)
    if (line1 || highlight || line2End) {
      return (
        <>
          {line1 && (
            <span
              className="block font-medium text-[#18181B]"
              style={{ fontWeight: 500 }}
            >
              {line1}
            </span>
          )}
          {(highlight || line2End) && (
            <span className="block font-medium text-[#18181B]">
              {highlight && (
                <span
                  className="text-[#02B28B] font-light mr-2 sm:mr-2.5"
                  style={{ fontWeight: 300, color: '#02B28B' }}
                >
                  {highlight}
                </span>
              )}
              {line2End && (
                <span style={{ fontWeight: 500, color: '#18181B' }}>
                  {line2End}
                </span>
              )}
            </span>
          )}
        </>
      )
    }

    // 3. Fallback title with optional highlight keyword
    if (title) {
      if (highlight && title.toLowerCase().includes(highlight.toLowerCase())) {
        const parts = title.split(new RegExp(`(${highlight})`, 'gi'))
        return (
          <span className="block font-medium text-[#18181B]">
            {parts.map((part, pIdx) => {
              const isMatch = part.toLowerCase() === highlight.toLowerCase()
              return (
                <span
                  key={`part-${pIdx}`}
                  className={isMatch ? 'text-[#02B28B] font-light' : 'text-[#18181B] font-medium'}
                  style={{
                    fontWeight: isMatch ? 300 : 500,
                    color: isMatch ? '#02B28B' : '#18181B',
                  }}
                >
                  {part}
                </span>
              )
            })}
          </span>
        )
      }

      return (
        <span
          className="block font-medium text-[#18181B]"
          style={{ fontWeight: 500 }}
        >
          {title}
        </span>
      )
    }

    return null
  }

  return (
    <div
      data-aos={dataAos}
      data-aos-duration={dataAosDuration}
      data-aos-delay={dataAosDelay}
      className={`flex flex-col ${alignStyles} mb-10 sm:mb-14 lg:mb-16 ${className}`}
    >
      {/* Eyebrow Pill Badge */}
      {badge && (
        <div
          className={`inline-flex items-center px-4 py-1.5 rounded-full bg-[#EBF7F5] border border-[#02B28B]/10 mb-4 sm:mb-6 transition-all duration-200 hover:scale-105 hover:bg-[#E0F3F0] hover:border-[#02B28B]/30 cursor-default select-none shadow-2xs ${badgeClassName}`}
        >
          <span className="text-[#02B28B] text-[13px] sm:text-[14px] font-medium tracking-tight">
            {badge}
          </span>
        </div>
      )}

      {/* Main Headline */}
      <HeadingTag
        className="text-[#18181B] m-0"
        style={fontStyleBase}
      >
        {renderHeadingLines()}
      </HeadingTag>

      {/* Optional Description */}
      {description && (
        <p
          className={`mt-4 sm:mt-5 text-[15px] sm:text-[16px] text-[#4A4A4A] max-w-[560px] leading-[150%] font-normal ${descriptionClassName}`}
          style={{ fontFamily: "'Roboto', var(--font-roboto), sans-serif" }}
        >
          {description}
        </p>
      )}
    </div>
  )
}

export default SectionHeader

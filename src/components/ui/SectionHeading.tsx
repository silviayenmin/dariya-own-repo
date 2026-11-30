'use client'

import React from 'react'
import { Badge, type BadgeVariant } from './Badge'

export type SectionAlign = 'left' | 'center' | 'right'
export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4'

export interface HeadingLine {
  text: string
  color?: string
  hasPrefixLine?: boolean
}

export interface SectionHeadingProps {
  badgeText?: string
  badgeIcon?: React.ReactNode
  badgeVariant?: BadgeVariant
  badgeShowDot?: boolean
  title?: React.ReactNode
  titleHighlight?: string
  lines?: HeadingLine[]
  titleAs?: HeadingTag
  description?: React.ReactNode
  align?: SectionAlign
  theme?: 'light' | 'dark'
  maxWidth?: string
  actions?: React.ReactNode
  actionsClassName?: string
  actionsStyle?: React.CSSProperties
  className?: string
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  badgeText,
  badgeIcon,
  badgeVariant = 'teal',
  badgeShowDot = true,
  title,
  titleHighlight,
  lines,
  titleAs = 'h1',
  description,
  align = 'left',
  theme = 'light',
  maxWidth = 'max-w-2xl',
  actions,
  actionsClassName,
  actionsStyle,
  className = '',
}) => {
  const alignContainerStyles: Record<SectionAlign, string> = {
    left: 'items-start text-left',
    center: 'items-center text-center',
    right: 'items-end text-right',
  }

  const isDark = theme === 'dark'
  const HeadingComponent = titleAs

  // Render title with optional highlighted phrase
  const renderTitleContent = () => {
    // If editorial lines array is provided: Apply exact Figma specs (Ubuntu 400 Regular, 63px, line-height 110%, letter-spacing -4%)
    if (lines && lines.length > 0) {
      return (
        <span
          className="flex flex-col whitespace-nowrap !font-normal"
          style={{
            fontFamily: "'Ubuntu', var(--font-ubuntu), sans-serif",
            fontWeight: 400,
            fontStyle: 'normal',
            fontSize: 'clamp(28px, 5vw, 63px)',
            lineHeight: '110%',
            letterSpacing: '-4%',
          }}
        >
          {lines.map((line, idx) => (
            <span
              key={idx}
              className={`inline-flex items-center leading-[110%] !font-normal ${
                line.color
                  ? ''
                  : idx === 0
                  ? 'text-[#02B28B]'
                  : idx === 1
                  ? isDark
                    ? 'text-white'
                    : 'text-[#18181B]'
                  : isDark
                  ? 'text-slate-300'
                  : 'text-[#85898F]'
              }`}
              style={{
                fontFamily: "'Ubuntu', var(--font-ubuntu), sans-serif",
                fontWeight: 400,
                fontStyle: 'normal',
                color: line.color,
              }}
            >
              {line.hasPrefixLine && (
                <span
                  className="inline-block w-8 sm:w-14 lg:w-20 h-[1.5px] bg-[#D4D4D8] mr-2 sm:mr-3 shrink-0 self-center"
                  aria-hidden="true"
                />
              )}
              {line.text}
            </span>
          ))}
        </span>
      )
    }

    if (typeof title !== 'string' || !titleHighlight) {
      return title
    }

    const parts = title.split(new RegExp(`(${titleHighlight})`, 'gi'))
    return parts.map((part, i) =>
      part.toLowerCase() === titleHighlight.toLowerCase() ? (
        <span key={i} className="text-[#05937A] underline decoration-[#02B28B]/30 underline-offset-4">
          {part}
        </span>
      ) : (
        part
      ),
    )
  }

  return (
    <div
      className={`w-full flex flex-col ${alignContainerStyles[align]} gap-2 font-sans ${className}`}
    >
      {/* 1. Optional Eyebrow / Kicker Badge */}
      {badgeText && (
        <div className="mb-1">
          <Badge
            variant={badgeVariant}
            size="md"
            showDot={badgeShowDot}
            icon={badgeIcon}
          >
            {badgeText}
          </Badge>
        </div>
      )}

      {/* 2. Main Section Title */}
      <HeadingComponent
        className={
          lines
            ? '!font-normal !m-0 !p-0'
            : `font-semibold tracking-[-0.02em] leading-[118%] ${
                isDark ? 'text-white' : 'text-[#124B41]'
              } ${
                titleAs === 'h1'
                  ? 'text-[32px] sm:text-[44px] lg:text-[56px]'
                  : titleAs === 'h2'
                  ? 'text-[28px] sm:text-[38px] lg:text-[44px]'
                  : titleAs === 'h3'
                  ? 'text-[24px] sm:text-[30px] lg:text-[36px]'
                  : 'text-[20px] sm:text-[24px] lg:text-[28px]'
              }`
        }
      >
        {renderTitleContent()}
      </HeadingComponent>

      {/* 3. Optional Subtitle / Explanatory Description */}
      {description && (
        <p
          className={`${maxWidth} text-[15px] sm:text-[17px] leading-[156%] font-normal ${
            isDark ? 'text-slate-300' : 'text-[#4A4A4A]'
          }`}
        >
          {description}
        </p>
      )}

      {/* 4. Optional Action Buttons */}
      {actions && (
        <div
          style={actionsStyle}
          className={`flex flex-wrap gap-3 ${
            align === 'center'
              ? 'justify-center'
              : align === 'right'
              ? 'justify-end'
              : 'justify-start'
          } ${actionsClassName ?? 'mt-2'}`}
        >
          {actions}
        </div>
      )}
    </div>
  )
}

export default SectionHeading

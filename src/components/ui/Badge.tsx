import React from 'react'

export type BadgeVariant = 'teal' | 'neutral' | 'dark' | 'outline' | 'cream'
export type BadgeSize = 'sm' | 'md' | 'lg'

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: BadgeVariant
  size?: BadgeSize
  showDot?: boolean
  dotColor?: string
  dotPulse?: boolean
  icon?: React.ReactNode
  uppercase?: boolean
  className?: string
  children: React.ReactNode
}

const variantStyles: Record<BadgeVariant, string> = {
  teal: 'bg-[rgba(2,178,139,0.08)] text-[#05937A] border border-[rgba(2,178,139,0.22)] shadow-2xs',
  neutral: 'bg-[#F9F9F9] text-[#252525] border border-[#EDEDED]',
  dark: 'bg-[#124B41] text-white border border-[#0D3831] shadow-2xs',
  outline: 'bg-transparent text-[#124B41] border border-[#124B41]/25',
  cream: 'bg-[#FEF9F0] text-[#124B41] border border-[#F0EBE0]',
}

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'h-[24px] px-2.5 text-[11px] gap-1.5',
  md: 'h-[30px] px-3.5 text-[12px] gap-2',
  lg: 'h-[36px] px-4 text-[13px] gap-2',
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'teal',
  size = 'md',
  showDot = false,
  dotColor,
  dotPulse = false,
  icon,
  uppercase = true,
  className = '',
  children,
  ...rest
}) => {
  const baseClasses =
    'inline-flex items-center justify-center font-medium font-sans rounded-full select-none leading-none'

  const combinedClasses = [
    baseClasses,
    variantStyles[variant],
    sizeStyles[size],
    uppercase ? 'uppercase tracking-wider' : 'normal-case tracking-normal',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const resolvedDotColor =
    dotColor || (variant === 'teal' ? '#02B28B' : variant === 'dark' ? '#2DD4BF' : '#124B41')

  return (
    <div className={combinedClasses} {...rest}>
      {showDot && (
        <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
          {dotPulse && (
            <span
              className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
              style={{ backgroundColor: resolvedDotColor }}
            />
          )}
          <span
            className="relative inline-flex h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: resolvedDotColor }}
          />
        </span>
      )}
      {icon && <span className="inline-flex shrink-0 items-center">{icon}</span>}
      <span>{children}</span>
    </div>
  )
}

export default Badge

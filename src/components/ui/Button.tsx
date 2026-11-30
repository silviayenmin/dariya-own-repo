'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowUpRight, ArrowRight, Loader2 } from 'lucide-react'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'white'
export type ButtonSize = 'sm' | 'md' | 'lg'
export type ArrowType = 'diagonal' | 'right'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  href?: string
  target?: string
  rel?: string
  showArrow?: boolean
  arrowType?: ArrowType
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  isLoading?: boolean
  fullWidth?: boolean
  className?: string
  children: React.ReactNode
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-[#124B41] hover:bg-[#0D3831] text-white shadow-sm hover:shadow active:bg-[#092B26] border border-transparent',
  secondary:
    'bg-white hover:bg-[#F9F9F9] text-[#124B41] border border-[#E2E8F0] shadow-xs hover:border-[#CBD5E1] active:bg-[#F1F5F9]',
  outline:
    'bg-transparent hover:bg-[#124B41]/8 text-[#124B41] border border-[#124B41] active:bg-[#124B41]/15',
  ghost:
    'bg-transparent hover:bg-black/5 text-[#252525] hover:text-[#124B41] border border-transparent',
  white:
    'bg-white hover:bg-white/90 text-[#124B41] shadow-md border border-transparent',
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-[36px] px-4 text-[13px] rounded-full gap-1.5',
  md: 'h-[44px] px-5 sm:px-6 text-[14px] sm:text-[15px] rounded-full gap-2',
  lg: 'h-[50px] sm:h-[54px] px-6 sm:px-8 text-[15px] sm:text-[16px] rounded-full gap-2.5',
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  href,
  target,
  rel,
  showArrow = false,
  arrowType = 'diagonal',
  leftIcon,
  rightIcon,
  isLoading = false,
  fullWidth = false,
  className = '',
  children,
  disabled,
  type = 'button',
  ...rest
}) => {
  const baseClasses =
    'inline-flex items-center justify-center font-normal font-sans leading-none select-none transition-all duration-150 ease-in-out cursor-pointer active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed whitespace-nowrap'

  const combinedClasses = [
    baseClasses,
    variantStyles[variant],
    sizeStyles[size],
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const ArrowIcon = arrowType === 'diagonal' ? ArrowUpRight : ArrowRight

  const content = (
    <>
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : (
        leftIcon && <span className="inline-flex shrink-0 items-center">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && (
        <span className="inline-flex shrink-0 items-center">{rightIcon}</span>
      )}
      {!isLoading && showArrow && (
        <ArrowIcon className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      )}
    </>
  )

  if (href) {
    const isExternal = href.startsWith('http://') || href.startsWith('https://') || target === '_blank'
    return (
      <Link
        href={href}
        target={target || (isExternal ? '_blank' : undefined)}
        rel={rel || (isExternal ? 'noopener noreferrer' : undefined)}
        className={combinedClasses}
      >
        {content}
      </Link>
    )
  }

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={combinedClasses}
      {...rest}
    >
      {content}
    </button>
  )
}

export default Button

'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { DaryaLogo } from './DaryaLogo'

export interface NavItem {
  label: string
  url: string
  openInNewTab?: boolean
}

export interface HeaderProps {
  headerData?: any
  siteSettings?: any
}

const DEFAULT_NAV_ITEMS: NavItem[] = [
  { label: 'Home', url: '/' },
  { label: 'Features', url: '/#features' },
  { label: 'Solutions', url: '/#solutions' },
  { label: 'Pricing', url: '/#pricing' },
  { label: 'Integrations', url: '/#integrations' },
  { label: 'Resources', url: '/#resources' },
  { label: 'About', url: '/#about' },
  { label: 'Contact', url: '/#contact' },
]

export const Header: React.FC<HeaderProps> = ({ headerData, siteSettings }) => {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Resolve logo from Header Global or Site Settings Global (with local design asset fallback)
  const resolvedLogo =
    headerData?.logo ||
    siteSettings?.branding?.primaryLogo ||
    siteSettings?.branding?.siteLogo

  // Resolve dynamic nav items from CMS Menu Group if configured, else fallback to design defaults
  const cmsItems: NavItem[] =
    headerData?.menuGroup?.menus?.[0]?.items?.map((item: any) => ({
      label: item.label,
      url:
        item.linkType === 'page' && item.page?.slug
          ? item.page.slug === 'home'
            ? '/'
            : `/${item.page.slug}`
          : item.customUrl || '/',
      openInNewTab: Boolean(item.openInNewTab),
    })) || []

  const navItems = cmsItems.length > 0 ? cmsItems : DEFAULT_NAV_ITEMS

  // CTA Button: Pure Admin-driven, with robust code fallback if empty in admin
  const ctaLabel = headerData?.ctaButton?.text?.trim() || 'Get Started'
  const ctaUrl =
    headerData?.ctaButton?.linkType === 'page' && headerData?.ctaButton?.page?.slug
      ? `/${headerData.ctaButton.page.slug}`
      : headerData?.ctaButton?.customUrl || '/get-started'
  const ctaOpenInNewTab = Boolean(headerData?.ctaButton?.openInNewTab)

  const isItemActive = (url: string) => {
    if (!pathname) return false
    if (url === '/') return pathname === '/'
    if (url.startsWith('/#')) return false
    return pathname === url || pathname.startsWith(`${url}/`)
  }

  return (
    <header className="w-full bg-white transition-all">
      {/* Centered header: max-w-[1440px] mx-auto matching exact Figma 1440px canvas and 71px grid padding */}
      <div
        data-aos="fade-down"
        data-aos-duration="700"
        className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-[71px] pt-6 lg:pt-[40px] pb-0 flex items-center justify-between"
      >
        {/* 1. Brand Logo (width: 141px, height: 27.12px) */}
        <div className="flex items-center shrink-0 transition-transform duration-200 hover:scale-105">
          <DaryaLogo logoMedia={resolvedLogo} />
        </div>

        {/* 2. Right Group: Floating Nav Capsule + Get Started Button (Matching Image 2 Figma) */}
        <div className="hidden xl:flex items-center gap-3 lg:gap-4 shrink-0">
          {/* Floating Nav Capsule (Frame 210: rounded 50px) */}
          <nav
            aria-label="Main Navigation"
            className="flex items-center justify-between h-[46px] bg-[#F9F9F9] rounded-[50px] px-[8px] gap-0.5 shadow-2xs"
          >
            {navItems.map((item, index) => {
              const active = isItemActive(item.url)
              return (
                <Link
                  key={`nav-item-${index}`}
                  href={item.url}
                  target={item.openInNewTab ? '_blank' : undefined}
                  rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
                  className={`group inline-flex items-center gap-[6px] rounded-[29px] text-[14px] leading-[21px] font-sans transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[rgba(2,178,139,0.08)] text-[#05937A] font-semibold px-[16px] py-[6.5px]'
                      : 'text-[#252525] font-normal px-[12px] py-[6.5px] hover:text-[#05937A] hover:bg-black/4'
                  }`}
                >
                  {/* Figma Ellipse 46: 6px x 6px #02B28B */}
                  <span
                    className="w-[6px] h-[6px] rounded-full shrink-0 bg-[#02B28B] transition-transform duration-200 group-hover:scale-125"
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* Right: Get Started Button (Figma Frame 3: #124B41, rounded 62px) */}
          <Link
            href={ctaUrl}
            target={ctaOpenInNewTab ? '_blank' : undefined}
            rel={ctaOpenInNewTab ? 'noopener noreferrer' : undefined}
            className="group min-w-[140px] h-[46px] rounded-[62px] bg-[#124B41] hover:bg-[#0D3831] text-white flex items-center justify-center px-[22px] py-[12.5px] gap-[10px] text-[14px] font-normal leading-[21px] transition-all duration-200 active:scale-98 hover:scale-105 hover:shadow-md hover:shadow-[#124B41]/25 shrink-0 shadow-xs whitespace-nowrap"
          >
            <span>{ctaLabel}</span>
            {/* akar-icons:arrow-up-right: 16px x 16px rotated 14deg */}
            <ArrowUpRight
              size={16}
              strokeWidth={2.2}
              className="rotate-[14deg] shrink-0 text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>

        {/* 4. Mobile / Tablet Hamburger Button */}
        <div className="flex xl:hidden items-center">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-xl text-[#124B41] hover:bg-[#F9F9F9] transition-colors"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* 5. Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-b border-[#EDEDED] bg-white px-6 py-4 shadow-lg animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-2">
            {navItems.map((item, index) => {
              const active = isItemActive(item.url)
              return (
                <Link
                  key={`mobile-nav-${index}`}
                  href={item.url}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-[8px] px-4 py-2.5 rounded-[29px] text-[14px] leading-[21px] font-sans ${
                    active
                      ? 'bg-[rgba(2,178,139,0.08)] text-[#05937A] font-semibold'
                      : 'text-[#252525] font-normal hover:bg-[#F9F9F9]'
                  }`}
                >
                  <span className="w-[6px] h-[6px] rounded-full bg-[#02B28B] shrink-0" />
                  <span>{item.label}</span>
                </Link>
              )
            })}

            <div className="pt-3 border-t border-gray-100 mt-1">
              <Link
                href={ctaUrl}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-[10px] h-[46px] rounded-[62px] bg-[#124B41] text-white text-[14px] font-normal"
              >
                <span>{ctaLabel}</span>
                <ArrowUpRight size={16} strokeWidth={2.2} className="rotate-[14deg]" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

export default Header

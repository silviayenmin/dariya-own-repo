'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAdminBranding, DEFAULT_ADMIN_BRANDING } from '@/utils/useAdminBranding'

export const AdminSidebarHeader: React.FC = () => {
  const pathname = usePathname()
  const isDashboardActive = pathname === '/admin' || pathname === '/admin/'
  const { adminLogoUrl, siteName } = useAdminBranding()

  const isCustomLogo = adminLogoUrl && adminLogoUrl !== DEFAULT_ADMIN_BRANDING.adminLogoUrl
  const logoSrc = isCustomLogo ? adminLogoUrl : '/images/darya-logo.png'

  return (
    <>
      <div className="dariya-sidebar-brand-header" style={{ padding: '22px 20px 16px', display: 'flex', alignItems: 'center' }}>
        <Link href="/admin" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }} title={siteName}>
          <img
            src={logoSrc}
            alt={siteName}
            suppressHydrationWarning
            style={{ height: '27px', width: 'auto', maxWidth: '141px', objectFit: 'contain' }}
            onError={(e) => {
              ;(e.currentTarget as HTMLImageElement).src = '/images/darya-logo.png'
            }}
          />
        </Link>
      </div>

      <div style={{ marginBottom: '8px', padding: '0 16px' }}>
        <Link
          href="/admin"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '13.5px',
            fontWeight: 600,
            textDecoration: 'none',
            color: isDashboardActive ? '#124B41' : '#64748B',
            backgroundColor: isDashboardActive ? '#E8F3F1' : 'transparent',
            transition: 'all 0.15s ease',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="7" height="9" x="3" y="3" rx="1"/>
            <rect width="7" height="5" x="14" y="3" rx="1"/>
            <rect width="7" height="9" x="14" y="12" rx="1"/>
            <rect width="7" height="5" x="3" y="16" rx="1"/>
          </svg>
          <span>Dashboard</span>
        </Link>
      </div>
    </>
  )
}

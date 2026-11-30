'use client'

import React from 'react'
import { useAdminBranding } from '@/utils/useAdminBranding'

/**
 * AdminLogo Component
 * Official Dariya Logo for Admin Sidebar & Header
 */
export const AdminLogo: React.FC = () => {
  const { adminLogoUrl, siteName } = useAdminBranding()

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', width: '100%', height: '100%' }}>
      <img
        src={adminLogoUrl || '/images/darya-logo.png'}
        alt={siteName}
        suppressHydrationWarning
        style={{
          height: '27px',
          width: 'auto',
          maxWidth: '141px',
          objectFit: 'contain',
          display: 'block',
        }}
        onError={(e) => {
          ;(e.currentTarget as HTMLImageElement).src = '/images/darya-logo.png'
        }}
      />
    </div>
  )
}

/**
 * AdminIcon Component
 * Compact geometric monogram for collapsed rail mode and breadcrumbs
 */
export const AdminIcon: React.FC = () => {
  const { adminIconUrl, siteName } = useAdminBranding()

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '32px',
        height: '32px',
        borderRadius: '8px',
        overflow: 'hidden',
      }}
      suppressHydrationWarning
    >
      <img
        src={adminIconUrl || '/images/dariya-icon.svg'}
        alt={siteName}
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        onError={(e) => {
          ;(e.currentTarget as HTMLImageElement).src = '/images/dariya-icon.svg'
        }}
      />
    </div>
  )
}

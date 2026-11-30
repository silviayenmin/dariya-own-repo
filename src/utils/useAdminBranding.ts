'use client'

import { useState, useEffect, useCallback } from 'react'
import { resolveMediaUrl } from '@/utils/media'

export interface AdminBranding {
  adminLogoUrl: string
  adminLogoDarkUrl: string
  adminIconUrl: string
  faviconUrl: string | null
  siteName: string
  siteTagline: string
}

export const DEFAULT_ADMIN_BRANDING: AdminBranding = {
  adminLogoUrl: '/images/darya-logo.png',
  adminLogoDarkUrl: '/images/darya-logo-white.png',
  adminIconUrl: '/images/dariya-icon.svg',
  faviconUrl: '/images/dariya-icon.svg',
  siteName: 'Dariya',
  siteTagline: 'Digital Experience & Content Platform',
}

const CACHE_KEY = 'darya_admin_branding_v6'
export const BRANDING_UPDATED_EVENT = 'dariya-admin-branding-updated'

let memoryBrandingCache: AdminBranding | null = null
let activeSyncPromise: Promise<AdminBranding | null> | null = null
let lastSyncTimestamp = 0
const SYNC_CACHE_TTL = 300 * 1000 // 5 minutes in-memory cache

function applyAdminFavicon(faviconUrl: string | null) {
  if (typeof document === 'undefined' || !faviconUrl) return
  try {
    let link = document.getElementById('dariya-dynamic-admin-favicon') as HTMLLinkElement | null
    if (!link) {
      link = document.createElement('link')
      link.id = 'dariya-dynamic-admin-favicon'
      link.rel = 'icon'
      document.head.appendChild(link)
    }
    if (link.href !== faviconUrl) {
      link.href = faviconUrl
    }
  } catch {
    // ignore DOM errors
  }
}

export function notifyAdminBrandingUpdated(newBranding: Partial<AdminBranding>) {
  if (typeof window === 'undefined') return

  try {
    const updated: AdminBranding = {
      ...(memoryBrandingCache || DEFAULT_ADMIN_BRANDING),
      ...newBranding,
    }
    memoryBrandingCache = updated
    lastSyncTimestamp = Date.now()
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(updated))

    if (updated.faviconUrl) {
      applyAdminFavicon(updated.faviconUrl)
    }

    window.dispatchEvent(new CustomEvent(BRANDING_UPDATED_EVENT, { detail: updated }))
  } catch (err) {
    console.warn('[Dariya Branding] Failed to broadcast branding update:', err)
  }
}

export async function syncAdminBrandingFromDb(force = false): Promise<AdminBranding | null> {
  if (typeof window === 'undefined') return null

  const now = Date.now()
  if (!force && memoryBrandingCache && now - lastSyncTimestamp < SYNC_CACHE_TTL) {
    return memoryBrandingCache
  }

  if (activeSyncPromise) {
    return activeSyncPromise
  }

  activeSyncPromise = (async () => {
    try {
      const res = await fetch('/api/globals/site-settings?depth=1', {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      })

      if (!res.ok) return null

      const data = await res.json()
      if (!data) return null

      let resolvedAdminLogo = resolveMediaUrl(data.branding?.adminLogo || data.branding?.primaryLogo)
      let resolvedAdminLogoDark = resolveMediaUrl(data.branding?.darkLogo || data.branding?.adminLogo || data.branding?.primaryLogo)
      let resolvedAdminIcon = resolveMediaUrl(data.branding?.adminIcon || data.branding?.favicon)
      let resolvedFavicon = resolveMediaUrl(data.branding?.favicon)

      if (resolvedAdminLogo && resolvedAdminLogo.includes('dariya-logo')) {
        resolvedAdminLogo = null
      }
      if (resolvedAdminLogoDark && resolvedAdminLogoDark.includes('dariya-logo')) {
        resolvedAdminLogoDark = null
      }

      const branding: AdminBranding = {
        adminLogoUrl: resolvedAdminLogo || DEFAULT_ADMIN_BRANDING.adminLogoUrl,
        adminLogoDarkUrl: resolvedAdminLogoDark || DEFAULT_ADMIN_BRANDING.adminLogoDarkUrl,
        adminIconUrl: resolvedAdminIcon || DEFAULT_ADMIN_BRANDING.adminIconUrl,
        faviconUrl: resolvedFavicon || DEFAULT_ADMIN_BRANDING.faviconUrl,
        siteName: data.general?.siteName?.trim() || DEFAULT_ADMIN_BRANDING.siteName,
        siteTagline: data.general?.siteTagline?.trim() || DEFAULT_ADMIN_BRANDING.siteTagline,
      }

      memoryBrandingCache = branding
      lastSyncTimestamp = Date.now()
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify(branding))
      } catch {}

      if (branding.faviconUrl) {
        applyAdminFavicon(branding.faviconUrl)
      }

      return branding
    } catch {
      return null
    } finally {
      activeSyncPromise = null
    }
  })()

  return activeSyncPromise
}

export function useAdminBranding(): AdminBranding {
  const [branding, setBranding] = useState<AdminBranding>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = sessionStorage.getItem(CACHE_KEY)
        if (cached) {
          const parsed = JSON.parse(cached)
          if (parsed && typeof parsed.siteName === 'string') {
            memoryBrandingCache = parsed
            return parsed
          }
        }
      } catch {}
    }
    return memoryBrandingCache || DEFAULT_ADMIN_BRANDING
  })

  const updateFromEvent = useCallback((event: Event) => {
    const customEvent = event as CustomEvent<AdminBranding>
    if (customEvent?.detail) {
      setBranding((prev) => ({ ...prev, ...customEvent.detail }))
    }
  }, [])

  useEffect(() => {
    window.addEventListener(BRANDING_UPDATED_EVENT, updateFromEvent)

    syncAdminBrandingFromDb().then((fresh) => {
      if (fresh) {
        setBranding((prev) => {
          if (
            prev.adminLogoUrl !== fresh.adminLogoUrl ||
            prev.adminIconUrl !== fresh.adminIconUrl ||
            prev.siteName !== fresh.siteName
          ) {
            return fresh
          }
          return prev
        })
      }
    })

    return () => {
      window.removeEventListener(BRANDING_UPDATED_EVENT, updateFromEvent)
    }
  }, [updateFromEvent])

  return branding
}

'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { Globe, Info, Search, Share2 } from 'lucide-react'
import { useFormFields } from '@payloadcms/ui'

interface GlobalSiteData {
  general?: {
    siteName?: string
  }
  branding?: {
    favicon?: any
  }
}

function extractMediaUrl(media: any): string | null {
  if (!media) return null
  if (typeof media === 'object') {
    return media.url || (media.filename ? `/api/media/file/${media.filename}` : null)
  }
  if (typeof media === 'string' && (media.startsWith('/') || media.startsWith('http'))) {
    return media
  }
  return null
}

export const PageSeoPreviewField: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'google' | 'social'>('google')
  const [globalSite, setGlobalSite] = useState<GlobalSiteData | null>(null)
  const [resolvedPageImgUrl, setResolvedPageImgUrl] = useState<string | null>(null)

  const pageTitle = useFormFields(([fields]) => (fields?.title?.value as string) || '')
  const pageSlug = useFormFields(([fields]) => (fields?.slug?.value as string) || '')
  const enableCustomSeo = useFormFields(([fields]) => Boolean(fields?.['seo.enableCustomSeo']?.value))
  const customMetaTitle = useFormFields(([fields]) => (fields?.['seo.metaTitle']?.value as string) || '')
  const customMetaDesc = useFormFields(([fields]) => (fields?.['seo.metaDescription']?.value as string) || '')
  const customMetaImage = useFormFields(([fields]) => fields?.['seo.metaImage']?.value)

  useEffect(() => {
    let active = true

    async function loadGlobals() {
      try {
        const siteRes = await fetch('/api/globals/site-settings?depth=1&draft=true', { cache: 'no-store' })
        if (!active) return
        if (siteRes.ok) {
          const siteJson = await siteRes.json()
          if (active) setGlobalSite(siteJson)
        }
      } catch {
        // Ignore silent fetch errors
      }
    }

    loadGlobals()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    if (!enableCustomSeo || !customMetaImage) {
      setResolvedPageImgUrl(null)
      return
    }

    const direct = extractMediaUrl(customMetaImage)
    if (direct) {
      setResolvedPageImgUrl(direct)
      return
    }

    if (typeof customMetaImage === 'number' || typeof customMetaImage === 'string') {
      fetch(`/api/media/${customMetaImage}`, { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((doc) => {
          if (active) setResolvedPageImgUrl(extractMediaUrl(doc))
        })
        .catch(() => {
          if (active) setResolvedPageImgUrl(null)
        })
    }

    return () => {
      active = false
    }
  }, [enableCustomSeo, customMetaImage])

  const siteName = globalSite?.general?.siteName?.trim() || 'Dariya'
  const baseCanonical = 'https://dariya.com'

  const cleanSlug = pageSlug.trim().replace(/^\/+|\/+$/g, '')
  const displayPath = !cleanSlug || cleanSlug === 'home' ? '' : `/${cleanSlug}`
  const displayUrl = `${baseCanonical}${displayPath}`

  const effectiveTitle =
    (enableCustomSeo && customMetaTitle.trim()) ||
    (pageTitle.trim() ? `${pageTitle.trim()} | ${siteName}` : siteName)

  const effectiveDesc =
    (enableCustomSeo && customMetaDesc.trim()) ||
    'Dariya - Digital Experience & Content Platform.'

  const effectiveOgUrl = (enableCustomSeo && resolvedPageImgUrl) || null
  const faviconUrl = extractMediaUrl(globalSite?.branding?.favicon) || '/images/dariya-icon.svg'

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '12px',
        padding: '18px 20px',
        marginBottom: '20px',
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.03)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
          paddingBottom: '14px',
          borderBottom: '1px solid #F1F5F9',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              backgroundColor: '#E8F3F1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#124B41',
            }}
          >
            <Globe size={15} />
          </div>
          <div>
            <h4 style={{ margin: 0, fontSize: '13.5px', fontWeight: 600, color: '#0F172A' }}>
              Search & Social Media Preview
            </h4>
            <p style={{ margin: '1px 0 0', fontSize: '11.5px', color: '#64748B' }}>
              Real-time simulated card of how this page renders across search engines & feeds
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'inline-flex',
            backgroundColor: '#F1F5F9',
            padding: '3px',
            borderRadius: '8px',
            gap: '2px',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('google')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              borderRadius: '6px',
              border: 'none',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              backgroundColor: activeTab === 'google' ? '#FFFFFF' : 'transparent',
              color: activeTab === 'google' ? '#124B41' : '#64748B',
              boxShadow: activeTab === 'google' ? '0 1px 2px rgba(15, 23, 42, 0.06)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            <Search size={13} />
            <span>Google Search</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('social')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              borderRadius: '6px',
              border: 'none',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              backgroundColor: activeTab === 'social' ? '#FFFFFF' : 'transparent',
              color: activeTab === 'social' ? '#124B41' : '#64748B',
              boxShadow: activeTab === 'social' ? '0 1px 2px rgba(15, 23, 42, 0.06)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            <Share2 size={13} />
            <span>Social Share Card</span>
          </button>
        </div>
      </div>

      <div style={{ marginTop: '16px' }}>
        {activeTab === 'google' ? (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              padding: '16px',
              maxWidth: '650px',
              fontFamily: 'arial, sans-serif',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <div
                style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  backgroundColor: '#F1F5F9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  flexShrink: 0,
                }}
              >
                <img
                  src={faviconUrl}
                  alt="Site Icon"
                  style={{ width: '16px', height: '16px', objectFit: 'contain' }}
                  onError={(e) => {
                    ;(e.currentTarget as HTMLElement).style.display = 'none'
                  }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, lineHeight: 1.25 }}>
                <span style={{ fontSize: '13px', color: '#202124', fontWeight: 500 }}>{siteName}</span>
                <span
                  style={{
                    fontSize: '11px',
                    color: '#4D5156',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {displayUrl}
                </span>
              </div>
            </div>

            <div
              style={{
                fontSize: '18px',
                color: '#1A0DAB',
                fontWeight: 400,
                lineHeight: 1.3,
                marginBottom: '4px',
                cursor: 'pointer',
                wordBreak: 'break-word',
              }}
            >
              {effectiveTitle}
            </div>

            <div
              style={{
                fontSize: '13px',
                color: '#4D5156',
                lineHeight: 1.5,
                wordBreak: 'break-word',
              }}
            >
              {effectiveDesc}
            </div>
          </div>
        ) : (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '10px',
              overflow: 'hidden',
              maxWidth: '520px',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '220px',
                backgroundColor: '#F1F5F9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              {effectiveOgUrl ? (
                <img
                  src={effectiveOgUrl}
                  alt="OG Banner Preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{ textAlign: 'center', color: '#94A3B8', padding: '20px' }}>
                  <Share2 size={32} style={{ margin: '0 auto 8px', opacity: 0.6 }} />
                  <div style={{ fontSize: '12.5px', fontWeight: 500 }}>No social card image selected</div>
                  <div style={{ fontSize: '11px', opacity: 0.75 }}>Upload an image in the SEO tab below</div>
                </div>
              )}
            </div>

            <div style={{ padding: '14px 16px', backgroundColor: '#F8FAFC', borderTop: '1px solid #E2E8F0' }}>
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  color: '#64748B',
                  letterSpacing: '0.04em',
                  marginBottom: '4px',
                }}
              >
                DARIYA.COM
              </div>
              <div
                style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#0F172A',
                  lineHeight: 1.35,
                  marginBottom: '6px',
                }}
              >
                {effectiveTitle}
              </div>
              <div
                style={{
                  fontSize: '12.5px',
                  color: '#64748B',
                  lineHeight: 1.45,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {effectiveDesc}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PageSeoPreviewField

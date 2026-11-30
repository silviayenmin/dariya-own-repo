'use client'

import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { useField, useForm, useDocumentInfo } from '@payloadcms/ui'
import {
  Settings,
  FileText,
  Send,
  MoreVertical,
  Building,
  Tag,
  Mail,
  Phone,
  MapPin,
  Check,
  Server,
  Eye,
  EyeOff,
  ChevronDown,
  Globe,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  History,
  Sparkles,
  Image as ImageIcon,
  Upload,
  Trash2,
  FolderOpen,
  X,
} from 'lucide-react'
import { resolveMediaUrl } from '@/utils/media'
import { notifyAdminBrandingUpdated, DEFAULT_ADMIN_BRANDING } from '@/utils/useAdminBranding'

// Dariya App Theme Palette - Deep Royal Blue & Cool Gray
const THEME_PRIMARY = '#124B41'
const THEME_PRIMARY_HOVER = '#0D3831'
const THEME_TINT_BG = '#E8F3F1'
const THEME_TINT_BORDER = '#BFDBFE'
const THEME_FOCUS_RING = '0 0 0 3px rgba(18, 75, 65, 0.15)'

// Official Google "G" multicolor Logo SVG
const GoogleLogoSvg: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
)

type SettingsTab = 'general' | 'seo' | 'smtp'
type MediaTarget = 'siteLogo' | 'favicon' | 'adminLogo' | 'adminIcon' | 'ogImage'

export const SiteSettingsAdminLayout: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general')
  const [isSavingDraft, setIsSavingDraft] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [overflowOpen, setOverflowOpen] = useState(false)
  const [providerDropdownOpen, setProviderDropdownOpen] = useState(false)
  const [showAppPassword, setShowAppPassword] = useState(false)
  const [showBrevoKey, setShowBrevoKey] = useState(false)

  // Test Email States
  const [testEmailAddress, setTestEmailAddress] = useState('test@example.com')
  const [isTestingEmail, setIsTestingEmail] = useState(false)
  const [testEmailResult, setTestEmailResult] = useState<{ success: boolean; message: string } | null>(null)

  // Payload Form Hooks
  const { submit, disabled } = useForm()
  const docInfo = useDocumentInfo()

  // ---------------------------------------------------------------------------
  // 1. GENERAL SETTINGS FIELDS
  // ---------------------------------------------------------------------------
  const siteNameField = useField<string>({ path: 'general.siteName' })
  const siteTaglineField = useField<string>({ path: 'general.siteTagline' })
  const siteDescriptionField = useField<string>({ path: 'general.siteDescription' })
  const contactEmailField = useField<string>({ path: 'general.contactEmail' })
  const contactPhoneField = useField<string>({ path: 'general.contactPhone' })
  const addressField = useField<string>({ path: 'general.address' })

  // ---------------------------------------------------------------------------
  // 2. SEO SETTINGS FIELDS
  // ---------------------------------------------------------------------------
  const defaultMetaTitleField = useField<string>({ path: 'seo.defaultMetaTitle' })
  const defaultMetaDescriptionField = useField<string>({ path: 'seo.defaultMetaDescription' })
  const siteUrlField = useField<string>({ path: 'seo.siteUrl' })
  const googleVerificationField = useField<string>({ path: 'seo.googleVerification' })
  const robotsDefaultField = useField<string>({ path: 'seo.robotsDefault' })
  const keywordsField = useField<string>({ path: 'seo.keywords' })
  const googleAnalyticsIdField = useField<string>({ path: 'seo.googleAnalyticsId' })
  const twitterHandleField = useField<string>({ path: 'seo.twitterHandle' })
  const defaultOgImageField = useField<any>({ path: 'seo.defaultOgImage' })

  // Logo & Favicon Media Fields (bound to branding in DB)
  const siteLogoField = useField<any>({ path: 'branding.primaryLogo' })
  const faviconField = useField<any>({ path: 'branding.favicon' })
  const adminLogoField = useField<any>({ path: 'branding.adminLogo' })
  const adminIconField = useField<any>({ path: 'branding.adminIcon' })

  // Media state for Logo, Favicon, and Admin Branding
  const [mediaCache, setMediaCache] = useState<Record<string, any>>({})
  const [mediaList, setMediaList] = useState<any[]>([])
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false)
  const [mediaPickerTarget, setMediaPickerTarget] = useState<MediaTarget | null>(null)
  const [isUploadingMedia, setIsUploadingMedia] = useState(false)

  const logoFileInputRef = useRef<HTMLInputElement>(null)
  const faviconFileInputRef = useRef<HTMLInputElement>(null)
  const adminLogoFileInputRef = useRef<HTMLInputElement>(null)
  const adminIconFileInputRef = useRef<HTMLInputElement>(null)
  const ogImageFileInputRef = useRef<HTMLInputElement>(null)

  // Fetch media docs for cached preview display
  useEffect(() => {
    const rawIds = [
      siteLogoField.value,
      faviconField.value,
      adminLogoField.value,
      adminIconField.value,
      defaultOgImageField.value,
    ].filter(Boolean)

    rawIds.forEach((item) => {
      const id = typeof item === 'object' ? item.id : item
      const idStr = String(id)
      if (idStr && idStr !== 'null' && idStr !== 'undefined' && !mediaCache[idStr]) {
        fetch(`/api/media/${idStr}?depth=0`)
          .then((r) => (r.ok ? r.json() : null))
          .then((doc) => {
            if (doc && doc.id) {
              setMediaCache((prev) => ({ ...prev, [String(doc.id)]: doc }))
            }
          })
          .catch(() => {})
      }
    })
  }, [
    siteLogoField.value,
    faviconField.value,
    adminLogoField.value,
    adminIconField.value,
    defaultOgImageField.value,
    mediaCache,
  ])

  const fetchMediaList = useCallback(async () => {
    try {
      const res = await fetch('/api/media?limit=40&sort=-createdAt&depth=0')
      if (res.ok) {
        const json = await res.json()
        const docs = json.docs || []
        setMediaList(docs)
        setMediaCache((prev) => {
          const next = { ...prev }
          docs.forEach((d: any) => {
            if (d.id) next[String(d.id)] = d
          })
          return next
        })
      }
    } catch (e) {
      console.warn('Failed to fetch media list', e)
    }
  }, [])

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>, target: MediaTarget) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    const file = files[0]
    setIsUploadingMedia(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append(
        '_payload',
        JSON.stringify({
          alt: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '),
        }),
      )
      const res = await fetch('/api/media', {
        method: 'POST',
        body: formData,
      })
      if (res.ok) {
        const createdDoc = await res.json()
        const doc = createdDoc.doc || createdDoc
        if (doc?.id) {
          setMediaCache((prev) => ({ ...prev, [String(doc.id)]: doc }))
          if (target === 'siteLogo') {
            siteLogoField.setValue(doc.id)
          } else if (target === 'favicon') {
            faviconField.setValue(doc.id)
          } else if (target === 'adminLogo') {
            adminLogoField.setValue(doc.id)
          } else if (target === 'adminIcon') {
            adminIconField.setValue(doc.id)
          } else if (target === 'ogImage') {
            defaultOgImageField.setValue(doc.id)
          }
          const label =
            target === 'siteLogo'
              ? 'Site Logo'
              : target === 'favicon'
              ? 'Favicon'
              : target === 'adminLogo'
              ? 'Admin App Logo'
              : target === 'ogImage'
              ? 'Social Share Banner'
              : 'Admin App Icon'
          setStatusMessage({
            type: 'success',
            text: `${label} uploaded successfully!`,
          })
          setIsMediaModalOpen(false)
          setMediaPickerTarget(null)
          setTimeout(() => setStatusMessage(null), 3000)
        }
      } else {
        alert('Upload failed. Please check the image format and size.')
      }
    } catch (err) {
      console.error(err)
      alert('Error uploading file')
    } finally {
      setIsUploadingMedia(false)
      if (e.target) e.target.value = ''
    }
  }

  const handleSelectMedia = (doc: any) => {
    if (!mediaPickerTarget || !doc?.id) return
    setMediaCache((prev) => ({ ...prev, [String(doc.id)]: doc }))
    if (mediaPickerTarget === 'siteLogo') {
      siteLogoField.setValue(doc.id)
    } else if (mediaPickerTarget === 'favicon') {
      faviconField.setValue(doc.id)
    } else if (mediaPickerTarget === 'adminLogo') {
      adminLogoField.setValue(doc.id)
    } else if (mediaPickerTarget === 'adminIcon') {
      adminIconField.setValue(doc.id)
    } else if (mediaPickerTarget === 'ogImage') {
      defaultOgImageField.setValue(doc.id)
    }
    setIsMediaModalOpen(false)
    setMediaPickerTarget(null)
  }

  const handleRemoveMedia = (target: MediaTarget) => {
    if (target === 'siteLogo') {
      siteLogoField.setValue(null)
    } else if (target === 'favicon') {
      faviconField.setValue(null)
    } else if (target === 'adminLogo') {
      adminLogoField.setValue(null)
    } else if (target === 'adminIcon') {
      adminIconField.setValue(null)
    } else if (target === 'ogImage') {
      defaultOgImageField.setValue(null)
    }
  }

  const currentSiteLogoDoc = useMemo(() => {
    const val = siteLogoField.value
    if (!val) return null
    if (typeof val === 'object' && val.url) return val
    const idStr = String(typeof val === 'object' ? val.id : val)
    return mediaCache[idStr] || null
  }, [siteLogoField.value, mediaCache])

  const currentFaviconDoc = useMemo(() => {
    const val = faviconField.value
    if (!val) return null
    if (typeof val === 'object' && val.url) return val
    const idStr = String(typeof val === 'object' ? val.id : val)
    return mediaCache[idStr] || null
  }, [faviconField.value, mediaCache])

  const currentAdminLogoDoc = useMemo(() => {
    const val = adminLogoField.value
    if (!val) return null
    if (typeof val === 'object' && val.url) return val
    const idStr = String(typeof val === 'object' ? val.id : val)
    return mediaCache[idStr] || null
  }, [adminLogoField.value, mediaCache])

  const currentAdminIconDoc = useMemo(() => {
    const val = adminIconField.value
    if (!val) return null
    if (typeof val === 'object' && val.url) return val
    const idStr = String(typeof val === 'object' ? val.id : val)
    return mediaCache[idStr] || null
  }, [adminIconField.value, mediaCache])

  const currentOgImageDoc = useMemo(() => {
    const val = defaultOgImageField.value
    if (!val) return null
    if (typeof val === 'object' && val.url) return val
    const idStr = String(typeof val === 'object' ? val.id : val)
    return mediaCache[idStr] || null
  }, [defaultOgImageField.value, mediaCache])

  // ---------------------------------------------------------------------------
  // 2. SMTP MAIL CONFIGURATION FIELDS
  // ---------------------------------------------------------------------------
  const smtpEnabledField = useField<boolean>({ path: 'smtpSettings.enabled' })
  const smtpProviderField = useField<string>({ path: 'smtpSettings.provider' })

  // Google SMTP
  const googleFromNameField = useField<string>({ path: 'smtpSettings.google.fromName' })
  const googleFromEmailField = useField<string>({ path: 'smtpSettings.google.fromEmail' })
  const googleUserField = useField<string>({ path: 'smtpSettings.google.user' })
  const googleAppPasswordField = useField<string>({ path: 'smtpSettings.google.appPassword' })

  // Brevo SMTP
  const brevoFromNameField = useField<string>({ path: 'smtpSettings.brevo.fromName' })
  const brevoFromEmailField = useField<string>({ path: 'smtpSettings.brevo.fromEmail' })
  const brevoUserField = useField<string>({ path: 'smtpSettings.brevo.brevoUser' })
  const brevoKeyField = useField<string>({ path: 'smtpSettings.brevo.brevoKey' })
  const brevoHostField = useField<string>({ path: 'smtpSettings.brevo.brevoHost' })
  const brevoPortField = useField<number>({ path: 'smtpSettings.brevo.brevoPort' })

  // Derived Values
  const isSmtpEnabled = smtpEnabledField.value !== false
  const activeProvider = smtpProviderField.value || 'google'

  // Last Published Date Formatter
  const lastPublishedFormatted = useMemo(() => {
    const raw =
      (docInfo as any)?.publishedDoc?.updatedAt ||
      (docInfo as any)?.publishedDoc?.createdAt ||
      (docInfo as any)?.initialData?.updatedAt
    if (raw) {
      try {
        const d = new Date(raw)
        return `Last published: ${d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })} ${d.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        })}`
      } catch {
        return 'Last published: Recently'
      }
    }
    return 'Ready to publish'
  }, [docInfo])

  // Versions count
  const versionsCount = useMemo(() => {
    const total =
      (docInfo as any)?.versions?.totalDocs ||
      (docInfo as any)?.versions?.length ||
      1
    return total
  }, [docInfo])

  // Document status badge
  const isPublished = (docInfo as any)?.initialData?._status !== 'draft'

  // Handlers
  const handleSaveDraft = async () => {
    setIsSavingDraft(true)
    setStatusMessage(null)
    try {
      if (typeof submit === 'function') {
        await submit({
          overrides: {
            _status: 'draft',
          },
        })
      }
      notifyAdminBrandingUpdated({
        adminLogoUrl:
          resolveMediaUrl(currentAdminLogoDoc) ||
          resolveMediaUrl(currentSiteLogoDoc) ||
          DEFAULT_ADMIN_BRANDING.adminLogoUrl,
        adminIconUrl: resolveMediaUrl(currentAdminIconDoc) || DEFAULT_ADMIN_BRANDING.adminIconUrl,
        faviconUrl: resolveMediaUrl(currentFaviconDoc, null),
        siteName: siteNameField.value || DEFAULT_ADMIN_BRANDING.siteName,
        siteTagline: siteTaglineField.value || DEFAULT_ADMIN_BRANDING.siteTagline,
      })
      setStatusMessage({ type: 'success', text: 'Draft saved successfully!' })
      setTimeout(() => setStatusMessage(null), 3500)
    } catch (err: any) {
      console.error('Error saving draft:', err)
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to save draft.' })
    } finally {
      setIsSavingDraft(false)
    }
  }

  const handlePublish = async () => {
    setIsPublishing(true)
    setStatusMessage(null)
    try {
      if (typeof submit === 'function') {
        await submit({
          overrides: {
            _status: 'published',
          },
        })
      }
      notifyAdminBrandingUpdated({
        adminLogoUrl:
          resolveMediaUrl(currentAdminLogoDoc) ||
          resolveMediaUrl(currentSiteLogoDoc) ||
          DEFAULT_ADMIN_BRANDING.adminLogoUrl,
        adminIconUrl: resolveMediaUrl(currentAdminIconDoc) || DEFAULT_ADMIN_BRANDING.adminIconUrl,
        faviconUrl: resolveMediaUrl(currentFaviconDoc, null),
        siteName: siteNameField.value || DEFAULT_ADMIN_BRANDING.siteName,
        siteTagline: siteTaglineField.value || DEFAULT_ADMIN_BRANDING.siteTagline,
      })
      setStatusMessage({ type: 'success', text: 'Site Settings published successfully!' })
      setTimeout(() => setStatusMessage(null), 3500)
    } catch (err: any) {
      console.error('Error publishing site settings:', err)
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to publish changes.' })
    } finally {
      setIsPublishing(false)
    }
  }

  const handleSendTestEmail = async () => {
    if (!testEmailAddress.trim()) {
      setTestEmailResult({ success: false, message: 'Please enter a valid recipient email address.' })
      return
    }
    setIsTestingEmail(true)
    setTestEmailResult(null)
    try {
      const res = await fetch('/api/test-smtp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: testEmailAddress.trim(),
          smtpSettings: {
            enabled: isSmtpEnabled,
            provider: activeProvider,
            google: {
              fromName: googleFromNameField.value,
              fromEmail: googleFromEmailField.value,
              user: googleUserField.value,
              appPassword: googleAppPasswordField.value,
            },
            brevo: {
              fromName: brevoFromNameField.value,
              fromEmail: brevoFromEmailField.value,
              brevoUser: brevoUserField.value,
              brevoKey: brevoKeyField.value,
              brevoHost: brevoHostField.value,
              brevoPort: brevoPortField.value,
            },
          },
        }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setTestEmailResult({
          success: true,
          message: data.message || `Test email successfully sent to ${testEmailAddress.trim()}!`,
        })
      } else {
        setTestEmailResult({
          success: false,
          message: data.error || 'Failed to verify SMTP connection. Please check your credentials.',
        })
      }
    } catch (err: any) {
      setTestEmailResult({
        success: false,
        message: err?.message || 'Network error while attempting to test SMTP dispatching.',
      })
    } finally {
      setIsTestingEmail(false)
    }
  }

  const modalTitle =
    mediaPickerTarget === 'siteLogo'
      ? 'Select Site Logo'
      : mediaPickerTarget === 'favicon'
      ? 'Select Favicon'
      : mediaPickerTarget === 'adminLogo'
      ? 'Select Admin App Logo'
      : mediaPickerTarget === 'ogImage'
      ? 'Select Social Share Banner (OG Image)'
      : 'Select Admin App Icon'

  return (
    <div
      className="mz-site-settings-container"
      style={{
        width: '100%',
        margin: '0 auto',
        padding: '16px 20px 48px 20px',
        fontFamily: "'Public Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        color: '#0F172A',
        boxSizing: 'border-box',
      }}
    >
      {/* ------------------------------------------------------------------- */}
      {/* 1. TOP HEADER & MAIN NAVIGATION                                     */}
      {/* ------------------------------------------------------------------- */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          paddingBottom: '20px',
        }}
      >
        {/* Left: Settings Icon, Title, and Pill Mode Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              backgroundColor: THEME_TINT_BG,
              border: `1px solid ${THEME_TINT_BORDER}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: THEME_PRIMARY,
              boxShadow: '0 1px 2px rgba(18, 75, 65, 0.1)',
            }}
          >
            <Settings size={22} strokeWidth={2.2} />
          </div>

          <h1
            style={{
              fontSize: '22px',
              fontWeight: 700,
              color: '#0F172A',
              margin: 0,
              letterSpacing: '-0.02em',
            }}
          >
            Site Settings
          </h1>

          {/* Sub Navigation Modes (Edit, Versions, API) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '6px' }}>
            <span
              style={{
                backgroundColor: '#F1F5F9',
                color: '#0F172A',
                fontWeight: 600,
                fontSize: '13px',
                padding: '5px 14px',
                borderRadius: '6px',
                cursor: 'default',
              }}
            >
              Edit
            </span>

            <a
              href="/admin/globals/site-settings/versions"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                color: '#475569',
                fontSize: '13px',
                fontWeight: 500,
                padding: '4px 10px',
                borderRadius: '6px',
                textDecoration: 'none',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#CBD5E1')}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#E2E8F0')}
            >
              Versions
              <span
                style={{
                  backgroundColor: '#E2E8F0',
                  color: '#334155',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: '9999px',
                }}
              >
                {versionsCount}
              </span>
            </a>

            <a
              href="/api/globals/site-settings"
              target="_blank"
              rel="noreferrer"
              style={{
                color: '#64748B',
                fontSize: '13px',
                fontWeight: 500,
                padding: '4px 10px',
                textDecoration: 'none',
                transition: 'color 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#0F172A')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#64748B')}
            >
              API
            </a>
          </div>
        </div>

        {/* Right: Publication Status & Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {/* Status Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '6px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: isPublished ? '#ECFDF5' : '#FFFBEB',
                color: isPublished ? '#059669' : '#D97706',
                border: `1px solid ${isPublished ? '#A7F3D0' : '#FDE68A'}`,
                borderRadius: '9999px',
                padding: '4px 12px',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: isPublished ? '#10B981' : '#F59E0B',
                  boxShadow: isPublished
                    ? '0 0 0 2px rgba(16, 185, 129, 0.2)'
                    : '0 0 0 2px rgba(245, 158, 11, 0.2)',
                }}
              />
              {isPublished ? 'Published' : 'Draft'}
            </span>
          </div>

          {/* Save Draft Button */}
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isSavingDraft || isPublishing || disabled}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#FFFFFF',
              color: '#334155',
              border: '1.5px solid #E2E8F0',
              borderRadius: '8px',
              padding: '8px 16px',
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: isSavingDraft || isPublishing ? 'not-allowed' : 'pointer',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              if (!isSavingDraft && !isPublishing) {
                e.currentTarget.style.backgroundColor = THEME_TINT_BG
                e.currentTarget.style.borderColor = THEME_PRIMARY
                e.currentTarget.style.color = THEME_PRIMARY
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#FFFFFF'
              e.currentTarget.style.borderColor = '#E2E8F0'
              e.currentTarget.style.color = '#334155'
            }}
          >
            <FileText size={16} strokeWidth={2} />
            {isSavingDraft ? 'Saving Draft...' : 'Save Draft'}
          </button>

          {/* Publish Changes Button (Mount Zion Signature Red #124B41) */}
          <button
            type="button"
            onClick={handlePublish}
            disabled={isSavingDraft || isPublishing || disabled}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: THEME_PRIMARY,
              color: '#FFFFFF',
              border: `1.5px solid ${THEME_PRIMARY}`,
              borderRadius: '8px',
              padding: '8px 20px',
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: isSavingDraft || isPublishing ? 'not-allowed' : 'pointer',
              boxShadow: '0 2px 8px rgba(18, 75, 65, 0.35)',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              if (!isSavingDraft && !isPublishing) {
                e.currentTarget.style.backgroundColor = THEME_PRIMARY_HOVER
                e.currentTarget.style.borderColor = THEME_PRIMARY_HOVER
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = THEME_PRIMARY
              e.currentTarget.style.borderColor = THEME_PRIMARY
            }}
          >
            <Send size={15} strokeWidth={2.2} />
            {isPublishing ? 'Publishing...' : 'Publish Changes'}
          </button>

          {/* Overflow Menu */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setOverflowOpen(!overflowOpen)}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#64748B',
                cursor: 'pointer',
              }}
            >
              <MoreVertical size={18} />
            </button>

            {overflowOpen && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '42px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '10px',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                  width: '210px',
                  zIndex: 50,
                  padding: '6px',
                }}
              >
                <a
                  href="/api/globals/site-settings"
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 12px',
                    fontSize: '13px',
                    color: '#334155',
                    textDecoration: 'none',
                    borderRadius: '6px',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F1F5F9')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <ExternalLink size={14} /> View Raw API JSON
                </a>
                <a
                  href="/admin/globals/site-settings/versions"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 12px',
                    fontSize: '13px',
                    color: '#334155',
                    textDecoration: 'none',
                    borderRadius: '6px',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F1F5F9')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <History size={14} /> Version History
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Save / Publish Status Notification Banner */}
      {statusMessage && (
        <div
          style={{
            marginBottom: '16px',
            padding: '10px 16px',
            borderRadius: '8px',
            fontSize: '13.5px',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: statusMessage.type === 'success' ? '#F0FDF4' : '#FEF2F2',
            color: statusMessage.type === 'success' ? '#166534' : '#991B1B',
            border: `1px solid ${statusMessage.type === 'success' ? '#BBF7D0' : '#C2DFDA'}`,
          }}
        >
          {statusMessage.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          {statusMessage.text}
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* 2. SECONDARY TABS BAR (General / SMTP Configuration)                */}
      {/* ------------------------------------------------------------------- */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          borderBottom: '1px solid #E2E8F0',
          marginBottom: '28px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
          {(
            [
              { id: 'general', label: 'General' },
              { id: 'seo', label: 'SEO Settings' },
              { id: 'smtp', label: 'SMTP Configuration' },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id)
                  setOverflowOpen(false)
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '10px 0 14px 0',
                  marginBottom: '-1px',
                  fontSize: '14.5px',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? THEME_PRIMARY : '#64748B',
                  borderBottom: isActive ? `3px solid ${THEME_PRIMARY}` : '3px solid transparent',
                  cursor: 'pointer',
                  transition: 'color 0.15s ease, border-color 0.15s ease',
                  display: 'inline-grid',
                  placeItems: 'center',
                }}
              >
                <span style={{ gridArea: '1 / 1' }}>{tab.label}</span>
                {/* Reserve bold text width so toggling active fontWeight never shifts sibling tabs */}
                <span
                  aria-hidden="true"
                  style={{
                    gridArea: '1 / 1',
                    fontWeight: 600,
                    visibility: 'hidden',
                    height: 0,
                    overflow: 'hidden',
                    pointerEvents: 'none',
                  }}
                >
                  {tab.label}
                </span>
              </button>
            )
          })}
        </div>

        <span
          style={{
            fontSize: '12.5px',
            color: '#64748B',
            paddingBottom: '10px',
            whiteSpace: 'nowrap',
          }}
        >
          {lastPublishedFormatted}
        </span>
      </div>

      {/* =================================================================== */}
      {/* SCREEN ONE: GENERAL SETTINGS                                        */}
      {/* =================================================================== */}
      {activeTab === 'general' && (
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
          padding: '32px 36px',
        }}
      >
        {/* Card Header: Icon, Heading, Description */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '28px' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              backgroundColor: THEME_TINT_BG,
              border: `1px solid ${THEME_TINT_BORDER}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: THEME_PRIMARY,
              flexShrink: 0,
            }}
          >
            <FileText size={22} strokeWidth={2.2} />
          </div>

          <div>
            <h2
              style={{
                fontSize: '20px',
                fontWeight: 700,
                color: '#0F172A',
                margin: '0 0 4px 0',
                letterSpacing: '-0.01em',
              }}
            >
              General Settings
            </h2>
            <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0, lineHeight: 1.5 }}>
              Manage your website&apos;s identity and contact information.
            </p>
          </div>
        </div>

        {/* Form Fields Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Row 1: Site Name (req) + Site Tagline */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  color: '#1E293B',
                  marginBottom: '8px',
                }}
              >
                Site Name <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <div className="mz-settings-input-wrap" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span className="mz-settings-input-icon">
                  <Building size={17} strokeWidth={2} />
                </span>
                <input
                  type="text"
                  className="mz-settings-input-field"
                  value={siteNameField.value || ''}
                  onChange={(e) => siteNameField.setValue(e.target.value)}
                  placeholder="Dariya"
                  style={{
                    width: '100%',
                    height: '48px',
                    padding: '0 16px 0 46px',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = THEME_PRIMARY
                    e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#E2E8F0'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                />
              </div>
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  color: '#1E293B',
                  marginBottom: '8px',
                }}
              >
                Site Tagline
              </label>
              <div className="mz-settings-input-wrap" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span className="mz-settings-input-icon">
                  <Tag size={17} strokeWidth={2} />
                </span>
                <input
                  type="text"
                  className="mz-settings-input-field"
                  value={siteTaglineField.value || ''}
                  onChange={(e) => siteTaglineField.setValue(e.target.value)}
                  placeholder="Inspiring Minds. Shaping Futures."
                  style={{
                    width: '100%',
                    height: '48px',
                    padding: '0 16px 0 46px',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = THEME_PRIMARY
                    e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#E2E8F0'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Row 1.5: WEBSITE BRANDING: Site Logo & Favicon */}
          <div style={{ marginTop: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: 700,
                  color: THEME_PRIMARY,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Website Branding
              </span>
              <span style={{ height: '1px', flex: 1, backgroundColor: '#E2E8F0' }} />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '20px',
              }}
            >
              {/* Card 1: Site Logo (White Logo for Header & Footer) */}
              <div
                style={{
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '18px 20px',
                  backgroundColor: '#FAFAFC',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <label
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 600,
                      color: '#1E293B',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                    }}
                  >
                    <ImageIcon size={16} style={{ color: THEME_PRIMARY }} />
                    Site Logo (White Logo)
                  </label>
                  <span
                    style={{
                      fontSize: '11px',
                      color: '#64748B',
                      backgroundColor: '#E2E8F0',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontWeight: 500,
                    }}
                  >
                    Header &amp; Footer
                  </span>
                </div>
                <p style={{ fontSize: '12px', color: '#64748B', margin: '0' }}>
                  Main white logo displayed in both the website header and footer.
                </p>

                {/* Dark Preview Area */}
                <div
                  style={{
                    backgroundColor: '#0F172A',
                    borderRadius: '8px',
                    height: '90px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '12px',
                    border: '1px solid #1E293B',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {currentSiteLogoDoc ? (
                    <img
                      src={resolveMediaUrl(currentSiteLogoDoc) || ''}
                      alt="Site Logo Preview"
                      style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                    />
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#64748B' }}>
                      <ImageIcon size={22} style={{ marginBottom: '4px', opacity: 0.5 }} />
                      <span style={{ fontSize: '11px', color: '#64748B' }}>No custom logo uploaded</span>
                    </div>
                  )}
                </div>

                {/* Buttons */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '2px' }}>
                  <button
                    type="button"
                    onClick={() => logoFileInputRef.current?.click()}
                    disabled={isUploadingMedia}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: THEME_PRIMARY,
                      color: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      padding: '7px 14px',
                      borderRadius: '6px',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = THEME_PRIMARY_HOVER)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = THEME_PRIMARY)}
                  >
                    <Upload size={14} />
                    {isUploadingMedia
                      ? 'Uploading...'
                      : currentSiteLogoDoc
                      ? 'Change Logo'
                      : 'Upload Logo'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      fetchMediaList()
                      setMediaPickerTarget('siteLogo')
                      setIsMediaModalOpen(true)
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#FFFFFF',
                      color: '#334155',
                      fontSize: '12.5px',
                      fontWeight: 500,
                      padding: '6px 12px',
                      borderRadius: '6px',
                      border: '1px solid #CBD5E1',
                      cursor: 'pointer',
                    }}
                  >
                    <FolderOpen size={14} />
                    Library
                  </button>

                  {currentSiteLogoDoc && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMedia('siteLogo')}
                      title="Reset to default logo"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        backgroundColor: '#FEF2F2',
                        color: '#DC2626',
                        fontSize: '12.5px',
                        fontWeight: 500,
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid #C2DFDA',
                        cursor: 'pointer',
                        marginLeft: 'auto',
                      }}
                    >
                      <Trash2 size={13} />
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {/* Card 2: Favicon (Browser Tab Icon) */}
              <div
                style={{
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '18px 20px',
                  backgroundColor: '#FAFAFC',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <label
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 600,
                      color: '#1E293B',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                    }}
                  >
                    <Globe size={16} style={{ color: THEME_PRIMARY }} />
                    Favicon
                  </label>
                  <span
                    style={{
                      fontSize: '11px',
                      color: '#64748B',
                      backgroundColor: '#E2E8F0',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontWeight: 500,
                    }}
                  >
                    Browser Tab
                  </span>
                </div>
                <p style={{ fontSize: '12px', color: '#64748B', margin: '0' }}>
                  Tab icon displayed in browser tabs, favorites and shortcuts.
                </p>

                {/* Browser Tab Mockup Preview */}
                <div
                  style={{
                    backgroundColor: '#E2E8F0',
                    borderRadius: '8px',
                    height: '90px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '12px',
                    border: '1px solid #CBD5E1',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '8px 8px 0 0',
                      padding: '8px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                      maxWidth: '240px',
                      width: '100%',
                    }}
                  >
                    <img
                      src={resolveMediaUrl(currentFaviconDoc) || '/images/dariya-icon.svg'}
                      alt="Favicon Preview"
                      style={{ width: '20px', height: '20px', objectFit: 'contain' }}
                    />
                    <span
                      style={{
                        fontSize: '12px',
                        color: '#334155',
                        fontWeight: 500,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {siteNameField.value || 'Dariya'}
                    </span>
                  </div>
                  {!currentFaviconDoc && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '6px',
                        right: '8px',
                        fontSize: '10px',
                        color: '#64748B',
                      }}
                    >
                      Default SVG Icon
                    </span>
                  )}
                </div>

                {/* Buttons */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '2px' }}>
                  <button
                    type="button"
                    onClick={() => faviconFileInputRef.current?.click()}
                    disabled={isUploadingMedia}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: THEME_PRIMARY,
                      color: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      padding: '7px 14px',
                      borderRadius: '6px',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = THEME_PRIMARY_HOVER)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = THEME_PRIMARY)}
                  >
                    <Upload size={14} />
                    {isUploadingMedia
                      ? 'Uploading...'
                      : currentFaviconDoc
                      ? 'Change Favicon'
                      : 'Upload Favicon'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      fetchMediaList()
                      setMediaPickerTarget('favicon')
                      setIsMediaModalOpen(true)
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#FFFFFF',
                      color: '#334155',
                      fontSize: '12.5px',
                      fontWeight: 500,
                      padding: '6px 12px',
                      borderRadius: '6px',
                      border: '1px solid #CBD5E1',
                      cursor: 'pointer',
                    }}
                  >
                    <FolderOpen size={14} />
                    Library
                  </button>

                  {currentFaviconDoc && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMedia('favicon')}
                      title="Reset to default favicon"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        backgroundColor: '#FEF2F2',
                        color: '#DC2626',
                        fontSize: '12.5px',
                        fontWeight: 500,
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid #C2DFDA',
                        cursor: 'pointer',
                        marginLeft: 'auto',
                      }}
                    >
                      <Trash2 size={13} />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Row 1.6: ADMIN APP BRANDING: Admin Panel Full Logo & Compact Icon */}
          <div style={{ marginTop: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: 700,
                  color: THEME_PRIMARY,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Admin App Branding
              </span>
              <span style={{ height: '1px', flex: 1, backgroundColor: '#E2E8F0' }} />
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '20px',
              }}
            >
              {/* Card 3: Admin App Full Logo (Sidebar & Login) */}
              <div
                style={{
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '18px 20px',
                  backgroundColor: '#FAFAFC',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <label
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 600,
                      color: '#1E293B',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                    }}
                  >
                    <ImageIcon size={16} style={{ color: THEME_PRIMARY }} />
                    Admin App Full Logo
                  </label>
                  <span
                    style={{
                      fontSize: '11px',
                      color: THEME_PRIMARY,
                      backgroundColor: THEME_TINT_BG,
                      border: `1px solid ${THEME_TINT_BORDER}`,
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontWeight: 600,
                    }}
                  >
                    Sidebar &amp; Login
                  </span>
                </div>
                <p style={{ fontSize: '12px', color: '#64748B', margin: '0' }}>
                  Full logo displayed at the top of the admin sidebar header and login screen.
                </p>

                {/* Dark Preview Area */}
                <div
                  style={{
                    backgroundColor: '#232333',
                    borderRadius: '8px',
                    height: '90px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '12px',
                    border: '1px solid #2e2f45',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {currentAdminLogoDoc ? (
                    <img
                      src={resolveMediaUrl(currentAdminLogoDoc) || ''}
                      alt="Admin Logo Preview"
                      style={{ maxHeight: '46px', maxWidth: '100%', objectFit: 'contain' }}
                    />
                  ) : (
                    <img
                      src="/images/darya-logo-white.png"
                      alt="Dariya Admin Logo"
                      style={{ maxHeight: '32px', maxWidth: '100%', objectFit: 'contain' }}
                    />
                  )}
                  {!currentAdminLogoDoc && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '6px',
                        right: '8px',
                        fontSize: '10px',
                        color: '#94A3B8',
                        backgroundColor: 'rgba(35, 35, 51, 0.85)',
                        padding: '1px 6px',
                        borderRadius: '4px',
                      }}
                    >
                      Dariya Logo
                    </span>
                  )}
                </div>

                {/* Buttons */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '2px' }}>
                  <button
                    type="button"
                    onClick={() => adminLogoFileInputRef.current?.click()}
                    disabled={isUploadingMedia}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: THEME_PRIMARY,
                      color: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      padding: '7px 14px',
                      borderRadius: '6px',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = THEME_PRIMARY_HOVER)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = THEME_PRIMARY)}
                  >
                    <Upload size={14} />
                    {isUploadingMedia
                      ? 'Uploading...'
                      : currentAdminLogoDoc
                      ? 'Change Logo'
                      : 'Upload Logo'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      fetchMediaList()
                      setMediaPickerTarget('adminLogo')
                      setIsMediaModalOpen(true)
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#FFFFFF',
                      color: '#334155',
                      fontSize: '12.5px',
                      fontWeight: 500,
                      padding: '6px 12px',
                      borderRadius: '6px',
                      border: '1px solid #CBD5E1',
                      cursor: 'pointer',
                    }}
                  >
                    <FolderOpen size={14} />
                    Library
                  </button>

                  {currentAdminLogoDoc && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMedia('adminLogo')}
                      title="Reset to default logo"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        backgroundColor: '#FEF2F2',
                        color: '#DC2626',
                        fontSize: '12.5px',
                        fontWeight: 500,
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid #C2DFDA',
                        cursor: 'pointer',
                        marginLeft: 'auto',
                      }}
                    >
                      <Trash2 size={13} />
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {/* Card 4: Admin App Compact Icon (Collapsed Sidebar) */}
              <div
                style={{
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '18px 20px',
                  backgroundColor: '#FAFAFC',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <label
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 600,
                      color: '#1E293B',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                    }}
                  >
                    <Sparkles size={16} style={{ color: THEME_PRIMARY }} />
                    Admin App Compact Icon
                  </label>
                  <span
                    style={{
                      fontSize: '11px',
                      color: THEME_PRIMARY,
                      backgroundColor: THEME_TINT_BG,
                      border: `1px solid ${THEME_TINT_BORDER}`,
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontWeight: 600,
                    }}
                  >
                    Collapsed Sidebar
                  </span>
                </div>
                <p style={{ fontSize: '12px', color: '#64748B', margin: '0' }}>
                  Compact badge icon displayed when the admin sidebar is collapsed or on mobile.
                </p>

                {/* Dark Preview Area */}
                <div
                  style={{
                    backgroundColor: '#232333',
                    borderRadius: '8px',
                    height: '90px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '12px',
                    border: '1px solid #2e2f45',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(255, 255, 255, 0.06)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    <img
                      src={resolveMediaUrl(currentAdminIconDoc) || '/images/dariya-icon.svg'}
                      alt="Admin Icon Preview"
                      style={{ width: '32px', height: '32px', objectFit: 'contain' }}
                    />
                  </div>
                  {!currentAdminIconDoc && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '6px',
                        right: '8px',
                        fontSize: '10px',
                        color: '#94A3B8',
                        backgroundColor: 'rgba(35, 35, 51, 0.85)',
                        padding: '1px 6px',
                        borderRadius: '4px',
                      }}
                    >
                      Dariya Icon
                    </span>
                  )}
                </div>

                {/* Buttons */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '2px' }}>
                  <button
                    type="button"
                    onClick={() => adminIconFileInputRef.current?.click()}
                    disabled={isUploadingMedia}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: THEME_PRIMARY,
                      color: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      padding: '7px 14px',
                      borderRadius: '6px',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = THEME_PRIMARY_HOVER)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = THEME_PRIMARY)}
                  >
                    <Upload size={14} />
                    {isUploadingMedia
                      ? 'Uploading...'
                      : currentAdminIconDoc
                      ? 'Change Icon'
                      : 'Upload Icon'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      fetchMediaList()
                      setMediaPickerTarget('adminIcon')
                      setIsMediaModalOpen(true)
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: '#FFFFFF',
                      color: '#334155',
                      fontSize: '12.5px',
                      fontWeight: 500,
                      padding: '6px 12px',
                      borderRadius: '6px',
                      border: '1px solid #CBD5E1',
                      cursor: 'pointer',
                    }}
                  >
                    <FolderOpen size={14} />
                    Library
                  </button>

                  {currentAdminIconDoc && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMedia('adminIcon')}
                      title="Reset to default icon"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        backgroundColor: '#FEF2F2',
                        color: '#DC2626',
                        fontSize: '12.5px',
                        fontWeight: 500,
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid #C2DFDA',
                        cursor: 'pointer',
                        marginLeft: 'auto',
                      }}
                    >
                      <Trash2 size={13} />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Site Description (Full Width Multiline) */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '13.5px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '8px',
              }}
            >
              Site Description
            </label>
            <div className="mz-settings-textarea-wrap" style={{ position: 'relative' }}>
              <span className="mz-settings-textarea-icon">
                <FileText size={17} strokeWidth={2} />
              </span>
              <textarea
                rows={3}
                className="mz-settings-textarea-field"
                value={siteDescriptionField.value || ''}
                onChange={(e) => siteDescriptionField.setValue(e.target.value)}
                placeholder="Dariya is a modern digital experience and content platform."
                style={{
                  width: '100%',
                  padding: '14px 16px 14px 46px',
                  border: '1px solid #E2E8F0',
                  borderRadius: '10px',
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  fontSize: '14px',
                  outline: 'none',
                  lineHeight: 1.5,
                  resize: 'vertical',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = THEME_PRIMARY
                  e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = '#E2E8F0'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              />
            </div>
          </div>

          {/* Row 3: Contact Email + Contact Phone */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  color: '#1E293B',
                  marginBottom: '8px',
                }}
              >
                Contact Email
              </label>
              <div className="mz-settings-input-wrap" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span className="mz-settings-input-icon">
                  <Mail size={17} strokeWidth={2} />
                </span>
                <input
                  type="email"
                  className="mz-settings-input-field"
                  value={contactEmailField.value || ''}
                  onChange={(e) => contactEmailField.setValue(e.target.value)}
                  placeholder="info@mountzion.ac.in"
                  style={{
                    width: '100%',
                    height: '48px',
                    padding: '0 16px 0 46px',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = THEME_PRIMARY
                    e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#E2E8F0'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                />
              </div>
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  color: '#1E293B',
                  marginBottom: '8px',
                }}
              >
                Contact Phone
              </label>
              <div className="mz-settings-input-wrap" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span className="mz-settings-input-icon">
                  <Phone size={17} strokeWidth={2} />
                </span>
                <input
                  type="text"
                  className="mz-settings-input-field"
                  value={contactPhoneField.value || ''}
                  onChange={(e) => contactPhoneField.setValue(e.target.value)}
                  placeholder="+91 73737 51513"
                  style={{
                    width: '100%',
                    height: '48px',
                    padding: '0 16px 0 46px',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = THEME_PRIMARY
                    e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#E2E8F0'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Row 4: Address (Multiline Textarea) */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '13.5px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '8px',
              }}
            >
              Address
            </label>
            <div className="mz-settings-textarea-wrap" style={{ position: 'relative' }}>
              <span className="mz-settings-textarea-icon">
                <MapPin size={17} strokeWidth={2} />
              </span>
              <textarea
                rows={2}
                className="mz-settings-textarea-field"
                value={addressField.value || ''}
                onChange={(e) => addressField.setValue(e.target.value)}
                placeholder="Enterprise Park, Tower A, Level 4"
                style={{
                  width: '100%',
                  padding: '14px 16px 14px 46px',
                  border: '1px solid #E2E8F0',
                  borderRadius: '10px',
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  fontSize: '14px',
                  outline: 'none',
                  lineHeight: 1.5,
                  resize: 'vertical',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = THEME_PRIMARY
                  e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = '#E2E8F0'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              />
            </div>
          </div>
        </div>
      </div>
      )}

      {/* =================================================================== */}
      {/* SCREEN THREE: SEO SETTINGS                                          */}
      {/* =================================================================== */}
      {activeTab === 'seo' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Card 1: Google SERP Preview Card */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
              padding: '28px 32px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '22px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  backgroundColor: THEME_TINT_BG,
                  border: `1px solid ${THEME_TINT_BORDER}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: THEME_PRIMARY,
                  flexShrink: 0,
                }}
              >
                <Globe size={22} strokeWidth={2.2} />
              </div>
              <div style={{ flex: 1 }}>
                <h2
                  style={{
                    fontSize: '20px',
                    fontWeight: 700,
                    color: '#0F172A',
                    margin: '0 0 4px 0',
                    letterSpacing: '-0.01em',
                  }}
                >
                  Global SEO & Social Settings
                </h2>
                <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0, lineHeight: 1.5 }}>
                  Configure website search engine meta tags, SERP snippets, canonical URLs, and social sharing previews.
                </p>
              </div>
            </div>

            {/* Google Search Live Preview Box */}
            <div
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '20px 24px',
                marginTop: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#475569',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  Google Search Live Preview
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    padding: '3px 8px',
                    borderRadius: '6px',
                    backgroundColor: '#E0F2FE',
                    color: '#0369A1',
                    fontWeight: 600,
                  }}
                >
                  Live SERP Simulation
                </span>
              </div>

              {/* SERP Item Box */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  padding: '16px',
                  maxWidth: '680px',
                }}
              >
                {/* URL line */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <div
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      backgroundColor: '#E2E8F0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '10px',
                      fontWeight: 700,
                      color: '#475569',
                    }}
                  >
                    D
                  </div>
                  <span style={{ fontSize: '13px', color: '#202124' }}>
                    {siteUrlField.value ? siteUrlField.value.replace(/\/$/, '') : 'https://daryabrand.com'}
                  </span>
                </div>

                {/* Title line */}
                <h3
                  style={{
                    fontSize: '19px',
                    fontWeight: 400,
                    color: '#1a0dab',
                    margin: '0 0 6px 0',
                    lineHeight: 1.3,
                    cursor: 'pointer',
                  }}
                >
                  {defaultMetaTitleField.value ||
                    (siteNameField.value
                      ? `${siteNameField.value} — ${siteTaglineField.value || 'Restaurant Management & Financial P&L'}`
                      : 'Dariya — Restaurant Management & Financial P&L Platform')}
                </h3>

                {/* Snippet line */}
                <p
                  style={{
                    fontSize: '14px',
                    color: '#4d5156',
                    margin: 0,
                    lineHeight: 1.5,
                  }}
                >
                  {defaultMetaDescriptionField.value ||
                    siteDescriptionField.value ||
                    'The profit & reconciliation command centre for Indian restaurants. Your true management P&L whenever you want to look.'}
                </p>
              </div>

              {/* Char Counters */}
              <div style={{ display: 'flex', gap: '20px', marginTop: '12px', fontSize: '12px', color: '#64748B' }}>
                <span>
                  Title:{' '}
                  <strong style={{ color: (defaultMetaTitleField.value?.length || 0) > 60 ? '#DC2626' : THEME_PRIMARY }}>
                    {defaultMetaTitleField.value?.length || 0}
                  </strong>{' '}
                  / 60 chars
                </span>
                <span>
                  Description:{' '}
                  <strong style={{ color: (defaultMetaDescriptionField.value?.length || 0) > 160 ? '#DC2626' : THEME_PRIMARY }}>
                    {defaultMetaDescriptionField.value?.length || 0}
                  </strong>{' '}
                  / 160 chars
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Meta Tags Configuration */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
              padding: '28px 32px',
            }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: '0 0 20px 0' }}>
              Primary Meta Information
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Default Meta Title */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ fontSize: '13.5px', fontWeight: 600, color: '#334155' }}>Default Meta Title</label>
                  <span style={{ fontSize: '12px', color: '#64748B' }}>
                    {defaultMetaTitleField.value?.length || 0} / 60 characters
                  </span>
                </div>
                <input
                  type="text"
                  value={defaultMetaTitleField.value || ''}
                  onChange={(e) => defaultMetaTitleField.setValue(e.target.value)}
                  placeholder="Dariya — Restaurant Management & Financial P&L Platform"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    fontSize: '14px',
                    color: '#0F172A',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = THEME_PRIMARY
                    e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#E2E8F0'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                />
              </div>

              {/* Default Meta Description */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ fontSize: '13.5px', fontWeight: 600, color: '#334155' }}>
                    Default Meta Description
                  </label>
                  <span style={{ fontSize: '12px', color: '#64748B' }}>
                    {defaultMetaDescriptionField.value?.length || 0} / 160 characters
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={defaultMetaDescriptionField.value || ''}
                  onChange={(e) => defaultMetaDescriptionField.setValue(e.target.value)}
                  placeholder="The profit & reconciliation command centre for Indian restaurants. Your true management P&L whenever you want to look."
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    fontSize: '14px',
                    color: '#0F172A',
                    outline: 'none',
                    resize: 'vertical',
                    boxSizing: 'border-box',
                    lineHeight: 1.5,
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = THEME_PRIMARY
                    e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#E2E8F0'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                />
              </div>

              {/* Row: Canonical URL & Meta Keywords */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
                    Canonical Site URL
                  </label>
                  <input
                    type="url"
                    value={siteUrlField.value || ''}
                    onChange={(e) => siteUrlField.setValue(e.target.value)}
                    placeholder="https://daryabrand.com"
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #E2E8F0',
                      borderRadius: '10px',
                      fontSize: '14px',
                      color: '#0F172A',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = THEME_PRIMARY
                      e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = '#E2E8F0'
                      e.currentTarget.style.boxShadow = 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
                    Meta Keywords (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={keywordsField.value || ''}
                    onChange={(e) => keywordsField.setValue(e.target.value)}
                    placeholder="restaurant, pos, profit, reconciliation, management"
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #E2E8F0',
                      borderRadius: '10px',
                      fontSize: '14px',
                      color: '#0F172A',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = THEME_PRIMARY
                      e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = '#E2E8F0'
                      e.currentTarget.style.boxShadow = 'none'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Indexing & Search Engine Directives */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
              padding: '28px 32px',
            }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: '0 0 20px 0' }}>
              Search Crawlers & Verification
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              {/* Robots Directive */}
              <div>
                <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
                  Robots Indexing Directive
                </label>
                <select
                  value={robotsDefaultField.value || 'index, follow'}
                  onChange={(e) => robotsDefaultField.setValue(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    fontSize: '14px',
                    color: '#0F172A',
                    backgroundColor: '#FFFFFF',
                    outline: 'none',
                    boxSizing: 'border-box',
                    cursor: 'pointer',
                  }}
                >
                  <option value="index, follow">index, follow (Standard / Recommended)</option>
                  <option value="noindex, follow">noindex, follow (Hide from search, follow links)</option>
                  <option value="noindex, nofollow">noindex, nofollow (Private / Staging only)</option>
                </select>
              </div>

              {/* Google Search Console */}
              <div>
                <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
                  Google Search Console Verification Code
                </label>
                <input
                  type="text"
                  value={googleVerificationField.value || ''}
                  onChange={(e) => googleVerificationField.setValue(e.target.value)}
                  placeholder="google-site-verification=abc123xyz..."
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    fontSize: '14px',
                    color: '#0F172A',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = THEME_PRIMARY
                    e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#E2E8F0'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                />
              </div>

              {/* Google Analytics ID */}
              <div>
                <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
                  Google Analytics ID (GA4)
                </label>
                <input
                  type="text"
                  value={googleAnalyticsIdField.value || ''}
                  onChange={(e) => googleAnalyticsIdField.setValue(e.target.value)}
                  placeholder="G-XXXXXXXXXX"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    fontSize: '14px',
                    color: '#0F172A',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = THEME_PRIMARY
                    e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#E2E8F0'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                />
              </div>

              {/* Twitter / X Handle */}
              <div>
                <label style={{ display: 'block', fontSize: '13.5px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
                  Twitter / X Handle
                </label>
                <input
                  type="text"
                  value={twitterHandleField.value || ''}
                  onChange={(e) => twitterHandleField.setValue(e.target.value)}
                  placeholder="@daryabrand"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    fontSize: '14px',
                    color: '#0F172A',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = THEME_PRIMARY
                    e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#E2E8F0'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Card 4: Open Graph & Social Sharing Banner */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
              padding: '28px 32px',
            }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: '0 0 6px 0' }}>
              Social Share Banner (Open Graph Image)
            </h3>
            <p style={{ fontSize: '13.5px', color: '#64748B', margin: '0 0 20px 0' }}>
              Displayed when links to this site are shared on WhatsApp, Facebook, LinkedIn, Twitter, and Slack. Recommended size: 1200 x 630px.
            </p>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '24px',
                padding: '16px',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                backgroundColor: '#F8FAFC',
                flexWrap: 'wrap',
              }}
            >
              {/* Thumbnail Preview */}
              <div
                style={{
                  width: '160px',
                  height: '90px',
                  borderRadius: '8px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  flexShrink: 0,
                }}
              >
                {currentOgImageDoc?.url ? (
                  <img
                    src={resolveMediaUrl(currentOgImageDoc.url) || undefined}
                    alt="OG Social Banner Preview"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <div style={{ textAlign: 'center', color: '#94A3B8' }}>
                    <ImageIcon size={28} style={{ margin: '0 auto 4px auto' }} />
                    <span style={{ fontSize: '11px', display: 'block' }}>1200 x 630</span>
                  </div>
                )}
              </div>

              {/* Upload Controls */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <input
                  ref={ogImageFileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  style={{ display: 'none' }}
                  onChange={(e) => handleUploadFile(e, 'ogImage')}
                />
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => ogImageFileInputRef.current?.click()}
                    disabled={isUploadingMedia}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '9px 16px',
                      backgroundColor: THEME_PRIMARY,
                      color: '#FFFFFF',
                      borderRadius: '8px',
                      border: 'none',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <Upload size={15} />
                    {isUploadingMedia ? 'Uploading...' : 'Upload Image'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMediaPickerTarget('ogImage')
                      fetchMediaList()
                      setIsMediaModalOpen(true)
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '9px 16px',
                      backgroundColor: '#FFFFFF',
                      color: '#334155',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <FolderOpen size={15} />
                    Browse Library
                  </button>

                  {currentOgImageDoc && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMedia('ogImage')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '9px 14px',
                        backgroundColor: '#FEE2E2',
                        color: '#991B1B',
                        borderRadius: '8px',
                        border: 'none',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={15} />
                      Remove
                    </button>
                  )}
                </div>
                <span style={{ fontSize: '12px', color: '#64748B' }}>
                  {currentOgImageDoc?.filename || 'No custom social banner selected (defaults to brand logo)'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Save Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '12px',
              padding: '16px 0',
            }}
          >
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={isSavingDraft || isPublishing || disabled}
              style={{
                padding: '10px 20px',
                borderRadius: '8px',
                backgroundColor: '#F1F5F9',
                color: '#334155',
                border: '1px solid #CBD5E1',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {isSavingDraft ? 'Saving Draft...' : 'Save Draft'}
            </button>

            <button
              type="button"
              onClick={handlePublish}
              disabled={isSavingDraft || isPublishing || disabled}
              style={{
                padding: '10px 24px',
                borderRadius: '8px',
                backgroundColor: THEME_PRIMARY,
                color: '#FFFFFF',
                border: 'none',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Check size={16} strokeWidth={2.5} />
              {isPublishing ? 'Publishing...' : 'Publish SEO Settings'}
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SCREEN TWO: SMTP CONFIGURATION                                      */}
      {/* =================================================================== */}
      {activeTab === 'smtp' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* --------------------------------------------------------------- */}
          {/* SECTION A: SMTP Mail Configuration (Toggle card)                */}
          {/* --------------------------------------------------------------- */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
              padding: '28px 32px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '20px' }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: THEME_TINT_BG,
                  border: `1px solid ${THEME_TINT_BORDER}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: THEME_PRIMARY,
                  flexShrink: 0,
                }}
              >
                <Mail size={22} strokeWidth={2.2} />
              </div>

              <div>
                <h2
                  style={{
                    fontSize: '19px',
                    fontWeight: 700,
                    color: '#0F172A',
                    margin: '0 0 4px 0',
                    letterSpacing: '-0.01em',
                  }}
                >
                  SMTP Mail Configuration
                </h2>
                <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
                  Configure outgoing email delivery for your website.
                </p>
              </div>
            </div>

            {/* Toggle Row Box */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 20px',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.02)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {/* iOS Style Switch Toggle */}
                <button
                  type="button"
                  onClick={() => smtpEnabledField.setValue(!isSmtpEnabled)}
                  style={{
                    width: '46px',
                    height: '26px',
                    borderRadius: '9999px',
                    backgroundColor: isSmtpEnabled ? THEME_PRIMARY : '#CBD5E1',
                    border: 'none',
                    padding: '3px',
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'background-color 0.2s ease',
                    outline: 'none',
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      backgroundColor: '#FFFFFF',
                      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.25)',
                      transform: isSmtpEnabled ? 'translateX(20px)' : 'translateX(0)',
                      transition: 'transform 0.2s ease',
                    }}
                  />
                </button>

                <div>
                  <div style={{ fontSize: '14.5px', fontWeight: 600, color: '#0F172A', marginBottom: '2px' }}>
                    Enable SMTP Email Dispatching
                  </div>
                  <div style={{ fontSize: '13px', color: '#64748B' }}>
                    When enabled, your site will send emails using the configured SMTP provider.
                  </div>
                </div>
              </div>

              {/* Status Badge */}
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: isSmtpEnabled ? '#ECFDF5' : '#F1F5F9',
                  color: isSmtpEnabled ? '#059669' : '#64748B',
                  border: `1px solid ${isSmtpEnabled ? '#A7F3D0' : '#E2E8F0'}`,
                  borderRadius: '9999px',
                  padding: '4px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    backgroundColor: isSmtpEnabled ? '#10B981' : '#94A3B8',
                  }}
                />
                {isSmtpEnabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>
          </div>

          {/* --------------------------------------------------------------- */}
          {/* SECTION B: Email Provider Selection                             */}
          {/* --------------------------------------------------------------- */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
              padding: '28px 32px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '20px' }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: THEME_TINT_BG,
                  border: `1px solid ${THEME_TINT_BORDER}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: THEME_PRIMARY,
                  flexShrink: 0,
                }}
              >
                <Server size={22} strokeWidth={2.2} />
              </div>

              <div>
                <h2
                  style={{
                    fontSize: '19px',
                    fontWeight: 700,
                    color: '#0F172A',
                    margin: '0 0 4px 0',
                    letterSpacing: '-0.01em',
                  }}
                >
                  Email Provider
                </h2>
                <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
                  Select your email service provider to send emails.
                </p>
              </div>
            </div>

            {/* Provider Select Box */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setProviderDropdownOpen(!providerDropdownOpen)}
                style={{
                  width: '100%',
                  height: '52px',
                  border: '1px solid #E2E8F0',
                  borderRadius: '10px',
                  backgroundColor: '#FFFFFF',
                  padding: '0 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'border-color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = THEME_PRIMARY)}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#E2E8F0')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {activeProvider === 'google' ? (
                    <GoogleLogoSvg size={20} />
                  ) : (
                    <Server size={20} color={THEME_PRIMARY} />
                  )}
                  <span style={{ fontSize: '14.5px', fontWeight: 600, color: '#0F172A' }}>
                    {activeProvider === 'google'
                      ? 'Google SMTP (Gmail / Google Workspace)'
                      : 'Brevo SMTP (Formerly Sendinblue)'}
                  </span>
                </div>
                <ChevronDown size={18} color="#64748B" />
              </button>

              {/* Helper text under provider select */}
              <div style={{ fontSize: '12.5px', color: '#64748B', marginTop: '8px' }}>
                {activeProvider === 'google'
                  ? 'Send website emails through your Google account.'
                  : 'Send transactional and notification emails through Brevo SMTP relay.'}
              </div>

              {/* Provider Dropdown Popup */}
              {providerDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '58px',
                    left: 0,
                    right: 0,
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                    zIndex: 40,
                    padding: '6px',
                  }}
                >
                  <div
                    onClick={() => {
                      smtpProviderField.setValue('google')
                      setProviderDropdownOpen(false)
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      backgroundColor: activeProvider === 'google' ? THEME_TINT_BG : 'transparent',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        activeProvider === 'google' ? THEME_TINT_BG : 'transparent')
                    }
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <GoogleLogoSvg size={20} />
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A' }}>
                          Google SMTP (Gmail / Google Workspace)
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748B' }}>
                          Recommended for standard school domains &amp; Google Workspace
                        </div>
                      </div>
                    </div>
                    {activeProvider === 'google' && <Check size={18} color={THEME_PRIMARY} strokeWidth={2.5} />}
                  </div>

                  <div
                    onClick={() => {
                      smtpProviderField.setValue('brevo')
                      setProviderDropdownOpen(false)
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      backgroundColor: activeProvider === 'brevo' ? THEME_TINT_BG : 'transparent',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        activeProvider === 'brevo' ? THEME_TINT_BG : 'transparent')
                    }
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <Server size={20} color={THEME_PRIMARY} />
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A' }}>
                          Brevo SMTP (Formerly Sendinblue)
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748B' }}>
                          High deliverability cloud transactional relay
                        </div>
                      </div>
                    </div>
                    {activeProvider === 'brevo' && <Check size={18} color={THEME_PRIMARY} strokeWidth={2.5} />}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* --------------------------------------------------------------- */}
          {/* SECTION C: SMTP Provider Settings (Dynamic Google / Brevo)      */}
          {/* --------------------------------------------------------------- */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
              padding: '28px 32px',
            }}
          >
            {/* Dynamic Card Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '24px' }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: THEME_TINT_BG,
                  border: `1px solid ${THEME_TINT_BORDER}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: THEME_PRIMARY,
                  flexShrink: 0,
                }}
              >
                <Settings size={22} strokeWidth={2.2} />
              </div>

              <div>
                <h2
                  style={{
                    fontSize: '19px',
                    fontWeight: 700,
                    color: '#0F172A',
                    margin: '0 0 4px 0',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {activeProvider === 'google' ? 'Google SMTP Settings' : 'Brevo SMTP Settings'}
                </h2>
                <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
                  {activeProvider === 'google'
                    ? 'Provide the required details for your Google SMTP configuration.'
                    : 'Provide the required credentials for your Brevo SMTP relay.'}
                </p>
              </div>
            </div>

            {/* Google Fields Form */}
            {activeProvider === 'google' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '28px' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '20px',
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E293B',
                        marginBottom: '8px',
                      }}
                    >
                      From Sender Name <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={googleFromNameField.value || ''}
                      onChange={(e) => googleFromNameField.setValue(e.target.value)}
                      placeholder="Dariya"
                      style={{
                        width: '100%',
                        height: '48px',
                        padding: '0 16px',
                        border: '1px solid #E2E8F0',
                        borderRadius: '10px',
                        backgroundColor: '#FFFFFF',
                        color: '#0F172A',
                        fontSize: '14px',
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = THEME_PRIMARY
                        e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = '#E2E8F0'
                        e.currentTarget.style.boxShadow = 'none'
                      }}
                    />
                  </div>

                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E293B',
                        marginBottom: '8px',
                      }}
                    >
                      From Email Address <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <input
                      type="email"
                      value={googleFromEmailField.value || ''}
                      onChange={(e) => googleFromEmailField.setValue(e.target.value)}
                      placeholder="info@mountzion.ac.in"
                      style={{
                        width: '100%',
                        height: '48px',
                        padding: '0 16px',
                        border: '1px solid #E2E8F0',
                        borderRadius: '10px',
                        backgroundColor: '#FFFFFF',
                        color: '#0F172A',
                        fontSize: '14px',
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = THEME_PRIMARY
                        e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = '#E2E8F0'
                        e.currentTarget.style.boxShadow = 'none'
                      }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '20px',
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E293B',
                        marginBottom: '8px',
                      }}
                    >
                      Gmail / Google Email Address (User ID) <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={googleUserField.value || ''}
                      onChange={(e) => googleUserField.setValue(e.target.value)}
                      placeholder="youraccount@gmail.com"
                      style={{
                        width: '100%',
                        height: '48px',
                        padding: '0 16px',
                        border: '1px solid #E2E8F0',
                        borderRadius: '10px',
                        backgroundColor: '#FFFFFF',
                        color: '#0F172A',
                        fontSize: '14px',
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = THEME_PRIMARY
                        e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = '#E2E8F0'
                        e.currentTarget.style.boxShadow = 'none'
                      }}
                    />
                  </div>

                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E293B',
                        marginBottom: '8px',
                      }}
                    >
                      Google App Password (16-Digit Key) <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <input
                        type={showAppPassword ? 'text' : 'password'}
                        value={googleAppPasswordField.value || ''}
                        onChange={(e) => googleAppPasswordField.setValue(e.target.value)}
                        placeholder="â€¢â€¢â€¢â€¢ â€¢â€¢â€¢â€¢ â€¢â€¢â€¢â€¢ â€¢â€¢â€¢â€¢"
                        style={{
                          width: '100%',
                          height: '48px',
                          padding: '0 44px 0 16px',
                          border: '1px solid #E2E8F0',
                          borderRadius: '10px',
                          backgroundColor: '#FFFFFF',
                          color: '#0F172A',
                          fontSize: '14px',
                          outline: 'none',
                          boxSizing: 'border-box',
                          letterSpacing: showAppPassword ? 'normal' : '0.15em',
                          transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = THEME_PRIMARY
                          e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = '#E2E8F0'
                          e.currentTarget.style.boxShadow = 'none'
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowAppPassword(!showAppPassword)}
                        style={{
                          position: 'absolute',
                          right: '14px',
                          background: 'none',
                          border: 'none',
                          color: '#94A3B8',
                          cursor: 'pointer',
                          padding: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                        title={showAppPassword ? 'Hide App Password' : 'Show App Password'}
                      >
                        {showAppPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748B', marginTop: '6px' }}>
                      Use a Google App Password, not your regular account password.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Brevo Fields Configuration */}
            {activeProvider === 'brevo' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '28px' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '20px',
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E293B',
                        marginBottom: '8px',
                      }}
                    >
                      From Sender Name <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={brevoFromNameField.value || ''}
                      onChange={(e) => brevoFromNameField.setValue(e.target.value)}
                      placeholder="Dariya"
                      style={{
                        width: '100%',
                        height: '48px',
                        padding: '0 16px',
                        border: '1px solid #E2E8F0',
                        borderRadius: '10px',
                        backgroundColor: '#FFFFFF',
                        color: '#0F172A',
                        fontSize: '14px',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = THEME_PRIMARY
                        e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = '#E2E8F0'
                        e.currentTarget.style.boxShadow = 'none'
                      }}
                    />
                  </div>

                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E293B',
                        marginBottom: '8px',
                      }}
                    >
                      From Email Address (Verified) <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <input
                      type="email"
                      value={brevoFromEmailField.value || ''}
                      onChange={(e) => brevoFromEmailField.setValue(e.target.value)}
                      placeholder="info@mountzion.ac.in"
                      style={{
                        width: '100%',
                        height: '48px',
                        padding: '0 16px',
                        border: '1px solid #E2E8F0',
                        borderRadius: '10px',
                        backgroundColor: '#FFFFFF',
                        color: '#0F172A',
                        fontSize: '14px',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = THEME_PRIMARY
                        e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = '#E2E8F0'
                        e.currentTarget.style.boxShadow = 'none'
                      }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '20px',
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E293B',
                        marginBottom: '8px',
                      }}
                    >
                      Brevo SMTP Login / Email <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={brevoUserField.value || ''}
                      onChange={(e) => brevoUserField.setValue(e.target.value)}
                      placeholder="e.g., 7f8b9a001@smtp-brevo.com"
                      style={{
                        width: '100%',
                        height: '48px',
                        padding: '0 16px',
                        border: '1px solid #E2E8F0',
                        borderRadius: '10px',
                        backgroundColor: '#FFFFFF',
                        color: '#0F172A',
                        fontSize: '14px',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = THEME_PRIMARY
                        e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = '#E2E8F0'
                        e.currentTarget.style.boxShadow = 'none'
                      }}
                    />
                  </div>

                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E293B',
                        marginBottom: '8px',
                      }}
                    >
                      Brevo SMTP Key / Master Password <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <input
                        type={showBrevoKey ? 'text' : 'password'}
                        value={brevoKeyField.value || ''}
                        onChange={(e) => brevoKeyField.setValue(e.target.value)}
                        placeholder="xsmtpsib-..."
                        style={{
                          width: '100%',
                          height: '48px',
                          padding: '0 44px 0 16px',
                          border: '1px solid #E2E8F0',
                          borderRadius: '10px',
                          backgroundColor: '#FFFFFF',
                          color: '#0F172A',
                          fontSize: '14px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = THEME_PRIMARY
                          e.currentTarget.style.boxShadow = THEME_FOCUS_RING
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = '#E2E8F0'
                          e.currentTarget.style.boxShadow = 'none'
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowBrevoKey(!showBrevoKey)}
                        style={{
                          position: 'absolute',
                          right: '14px',
                          background: 'none',
                          border: 'none',
                          color: '#94A3B8',
                          cursor: 'pointer',
                        }}
                      >
                        {showBrevoKey ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '20px',
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E293B',
                        marginBottom: '8px',
                      }}
                    >
                      Brevo Host
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={brevoHostField.value || 'smtp-relay.brevo.com'}
                      style={{
                        width: '100%',
                        height: '48px',
                        padding: '0 16px',
                        border: '1px solid #E2E8F0',
                        borderRadius: '10px',
                        backgroundColor: '#F8FAFC',
                        color: '#64748B',
                        fontSize: '14px',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#1E293B',
                        marginBottom: '8px',
                      }}
                    >
                      Brevo Port
                    </label>
                    <input
                      type="number"
                      readOnly
                      value={brevoPortField.value || 587}
                      style={{
                        width: '100%',
                        height: '48px',
                        padding: '0 16px',
                        border: '1px solid #E2E8F0',
                        borderRadius: '10px',
                        backgroundColor: '#F8FAFC',
                        color: '#64748B',
                        fontSize: '14px',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Test Email Sub-Section Box */}
            <div
              style={{
                backgroundColor: '#F8FAFC',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                padding: '18px 22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    backgroundColor: THEME_TINT_BG,
                    color: THEME_PRIMARY,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Send size={18} strokeWidth={2.2} />
                </div>

                <div>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#0F172A', marginBottom: '2px' }}>
                    Test Email Address
                  </div>
                  <div style={{ fontSize: '12.5px', color: '#64748B' }}>
                    Send a test email to verify your SMTP configuration.
                  </div>
                </div>
              </div>

              {/* Right side input and Send Button */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <input
                  type="email"
                  value={testEmailAddress}
                  onChange={(e) => setTestEmailAddress(e.target.value)}
                  placeholder="test@example.com"
                  style={{
                    height: '42px',
                    padding: '0 14px',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    fontSize: '13.5px',
                    minWidth: '240px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = THEME_PRIMARY)}
                  onBlur={(e) => (e.currentTarget.style.borderColor = '#E2E8F0')}
                />

                <button
                  type="button"
                  onClick={handleSendTestEmail}
                  disabled={isTestingEmail}
                  style={{
                    height: '42px',
                    padding: '0 18px',
                    backgroundColor: '#FFFFFF',
                    color: THEME_PRIMARY,
                    border: `1.5px solid ${THEME_PRIMARY}`,
                    borderRadius: '8px',
                    fontSize: '13.5px',
                    fontWeight: 600,
                    cursor: isTestingEmail ? 'not-allowed' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    if (!isTestingEmail) e.currentTarget.style.backgroundColor = THEME_TINT_BG
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#FFFFFF'
                  }}
                >
                  <Send size={15} strokeWidth={2.2} />
                  {isTestingEmail ? 'Sending...' : 'Send Test Email'}
                </button>
              </div>

              {/* Test Email Result Banner */}
              {testEmailResult && (
                <div
                  style={{
                    width: '100%',
                    marginTop: '8px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: testEmailResult.success ? '#F0FDF4' : '#FEF2F2',
                    color: testEmailResult.success ? '#166534' : '#991B1B',
                    border: `1px solid ${testEmailResult.success ? '#BBF7D0' : '#C2DFDA'}`,
                  }}
                >
                  {testEmailResult.success ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                  <span>{testEmailResult.message}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hidden File Inputs for all 4 Branding Uploads */}
      <input
        type="file"
        ref={logoFileInputRef}
        style={{ display: 'none' }}
        accept="image/*"
        onChange={(e) => handleUploadFile(e, 'siteLogo')}
      />
      <input
        type="file"
        ref={faviconFileInputRef}
        style={{ display: 'none' }}
        accept="image/*,.ico"
        onChange={(e) => handleUploadFile(e, 'favicon')}
      />
      <input
        type="file"
        ref={adminLogoFileInputRef}
        style={{ display: 'none' }}
        accept="image/*"
        onChange={(e) => handleUploadFile(e, 'adminLogo')}
      />
      <input
        type="file"
        ref={adminIconFileInputRef}
        style={{ display: 'none' }}
        accept="image/*"
        onChange={(e) => handleUploadFile(e, 'adminIcon')}
      />

      {/* Media Library Selector Modal */}
      {isMediaModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={() => {
            setIsMediaModalOpen(false)
            setMediaPickerTarget(null)
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              maxWidth: '800px',
              width: '100%',
              maxHeight: '85vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
              overflow: 'hidden',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '18px 24px',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0F172A' }}>
                  {modalTitle}
                </h3>
                <p style={{ margin: '2px 0 0 0', fontSize: '13px', color: '#64748B' }}>
                  Choose from existing media library or upload a new file.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsMediaModalOpen(false)
                  setMediaPickerTarget(null)
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer',
                  padding: '6px',
                  borderRadius: '6px',
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body: Media Grid */}
            <div
              style={{
                padding: '20px 24px',
                overflowY: 'auto',
                flex: 1,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                gap: '14px',
              }}
            >
              {mediaList.length === 0 ? (
                <div
                  style={{
                    gridColumn: '1 / -1',
                    textAlign: 'center',
                    padding: '40px 20px',
                    color: '#64748B',
                    fontSize: '14px',
                  }}
                >
                  No media files found. Use the &quot;Upload&quot; button to add an image.
                </div>
              ) : (
                mediaList.map((doc: any) => {
                  const url = resolveMediaUrl(doc)
                  return (
                    <div
                      key={doc.id}
                      onClick={() => handleSelectMedia(doc)}
                      style={{
                        border: '1px solid #E2E8F0',
                        borderRadius: '8px',
                        padding: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: '#F8FAFC',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = THEME_PRIMARY
                        e.currentTarget.style.backgroundColor = THEME_TINT_BG
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = '#E2E8F0'
                        e.currentTarget.style.backgroundColor = '#F8FAFC'
                      }}
                    >
                      <div
                        style={{
                          width: '100%',
                          height: '80px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: '#0F172A',
                          borderRadius: '6px',
                          overflow: 'hidden',
                          marginBottom: '6px',
                        }}
                      >
                        {url ? (
                          <img
                            src={url}
                            alt={doc.alt || doc.filename || 'media'}
                            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                          />
                        ) : (
                          <ImageIcon size={24} style={{ color: '#64748B' }} />
                        )}
                      </div>
                      <span
                        style={{
                          fontSize: '11px',
                          color: '#334155',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          width: '100%',
                          textAlign: 'center',
                        }}
                        title={doc.filename}
                      >
                        {doc.filename || `Image #${doc.id}`}
                      </span>
                    </div>
                  )
                })
              )}
            </div>

            {/* Modal Footer */}
            <div
              style={{
                padding: '14px 24px',
                borderTop: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '10px',
                backgroundColor: '#F8FAFC',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  if (mediaPickerTarget === 'siteLogo') logoFileInputRef.current?.click()
                  else if (mediaPickerTarget === 'favicon') faviconFileInputRef.current?.click()
                  else if (mediaPickerTarget === 'adminLogo') adminLogoFileInputRef.current?.click()
                  else if (mediaPickerTarget === 'adminIcon') adminIconFileInputRef.current?.click()
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: THEME_PRIMARY,
                  color: '#FFFFFF',
                  padding: '7px 16px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = THEME_PRIMARY_HOVER)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = THEME_PRIMARY)}
              >
                <Upload size={14} />
                Upload New Image
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SiteSettingsAdminLayout

'use client'

import React, { useEffect, useRef, useState } from 'react'
import { FieldLabel, useDocumentInfo, useField, useFormFields } from '@payloadcms/ui'
import { Check, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import type { TextFieldClientProps } from 'payload'
import { formatAutoSlug, formatSlug } from '@/utils/slugify'

const ROUTABLE_COLLECTIONS = new Set(['pages'])

export const AutoSlugField: React.FC<TextFieldClientProps> = ({ field, path, readOnly }) => {
  const fieldPath = path || field?.name || 'slug'
  const { value, setValue, showError, errorMessage } = useField<string>({ path: fieldPath })
  const { id, collectionSlug } = useDocumentInfo()
  const allowSlashes = Boolean((field as any)?.admin?.custom?.allowSlashes)
  const titleFieldName = String((field as any)?.admin?.custom?.titleField || 'title')
  const resolvedTitle = useFormFields(
    ([fields]) => (fields?.[titleFieldName]?.value as string) || '',
  )

  const [originHost, setOriginHost] = useState<string>('')
  const [originUrl, setOriginUrl] = useState<string>('')
  const [copied, setCopied] = useState<boolean>(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOriginHost(window.location.host)
      setOriginUrl(window.location.origin)
    }
  }, [])

  // Keep existing documents or manually edited slugs locked unless user resets to auto-sync
  const isManualRef = useRef<boolean>(Boolean(id) || Boolean(value && String(value).trim()))

  useEffect(() => {
    if (readOnly || isManualRef.current) return
    const nextSlug = formatAutoSlug(resolvedTitle)
    if (nextSlug !== (value || '')) {
      setValue(nextSlug)
    }
  }, [resolvedTitle, readOnly, setValue, value])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    isManualRef.current = true
    setValue(e.target.value)
  }

  const handleBlur = () => {
    if (!id && typeof value === 'string' && value.trim().length > 0) {
      const cleaned = formatSlug(value, allowSlashes)
      if (cleaned !== value) {
        setValue(cleaned)
      }
    }
  }

  const handleRegenerate = () => {
    if (readOnly) return
    isManualRef.current = false
    const nextSlug = formatAutoSlug(resolvedTitle)
    setValue(nextSlug)
  }

  const description =
    typeof field?.admin?.description === 'string' ? field.admin.description : ''
  const placeholder =
    typeof field?.admin?.placeholder === 'string' ? field.admin.placeholder : ''

  const showLiveUrlBar = Boolean(collectionSlug && ROUTABLE_COLLECTIONS.has(collectionSlug))
  const cleanSlug = (value || '').trim().replace(/^\/+|\/+$/g, '')
  const livePath = cleanSlug === 'home' || !cleanSlug ? '/' : `/${cleanSlug}`

  const displayUrl = originHost ? `${originHost}${livePath}` : livePath
  const fullUrl = originUrl ? `${originUrl}${livePath}` : livePath

  const handleCopyUrl = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(fullUrl).then(
        () => {
          setCopied(true)
          toast.success(`Copied ${fullUrl}`)
          setTimeout(() => setCopied(false), 1800)
        },
        () => toast.error('Could not copy URL'),
      )
    }
  }

  return (
    <div className={`field-type text ${showError ? 'error' : ''}`}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <FieldLabel label={field?.label} required={field?.required} path={fieldPath} />
        {!readOnly && resolvedTitle && (
          <button
            type="button"
            onClick={handleRegenerate}
            title="Auto-generate slug from title"
            style={{
              background: 'none',
              border: 'none',
              padding: '0',
              fontSize: '11.5px',
              fontWeight: 600,
              color: '#124B41',
              cursor: 'pointer',
              textDecoration: 'none',
            }}
          >
            Auto-generate
          </button>
        )}
      </div>

      <div className="field-type__wrap">
        <input
          id={`field-${fieldPath.replace(/\./g, '__')}`}
          name={fieldPath}
          type="text"
          value={value || ''}
          onChange={handleInputChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={Boolean(readOnly)}
        />
      </div>

      {showError && errorMessage && (
        <div className="tooltip--show field-error" style={{ color: '#DC2626', fontSize: '12px', marginTop: '4px' }}>
          {errorMessage}
        </div>
      )}

      {description && <div className="field-description">{description}</div>}

      {showLiveUrlBar && (
        <div
          style={{
            marginTop: '10px',
            padding: '7px 10px',
            borderRadius: '8px',
            backgroundColor: '#F8FAFC',
            border: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            minWidth: 0,
          }}
        >
          <a
            href={livePath}
            target="_blank"
            rel="noopener noreferrer"
            title={fullUrl}
            style={{
              fontSize: '12.5px',
              fontWeight: 500,
              color: '#124B41',
              textDecoration: 'none',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              minWidth: 0,
              flex: '1 1 auto',
            }}
          >
            {displayUrl}
          </a>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={handleCopyUrl}
              title="Copy full URL"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                height: '26px',
                padding: '0 10px',
                borderRadius: '6px',
                border: `1px solid ${copied ? '#A7F3D0' : '#CBD5E1'}`,
                backgroundColor: copied ? '#ECFDF5' : '#FFFFFF',
                color: copied ? '#059669' : '#334155',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {copied ? (
                <>
                  <Check size={12} strokeWidth={2.5} />
                  <span>Copied</span>
                </>
              ) : (
                <span>Copy</span>
              )}
            </button>

            <a
              href={livePath}
              target="_blank"
              rel="noopener noreferrer"
              title={`Open ${livePath} in new tab`}
              aria-label={`Open ${livePath} in new tab`}
              style={{
                width: '26px',
                height: '26px',
                borderRadius: '6px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#64748B',
                textDecoration: 'none',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#E8F3F1'
                e.currentTarget.style.color = '#124B41'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent'
                e.currentTarget.style.color = '#64748B'
              }}
            >
              <ExternalLink size={14} strokeWidth={2} />
            </a>
          </div>
        </div>
      )}
    </div>
  )
}

export default AutoSlugField

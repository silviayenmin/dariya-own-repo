'use client'

import React from 'react'
import { useFormFields } from '@payloadcms/ui'
import { ExternalLink } from 'lucide-react'

export const CustomPreviewButton: React.FC = () => {
  const slugField = useFormFields(([fields]) => fields?.slug)
  const slug = (slugField?.value as string) || ''

  let href = '/?preview=true'
  if (slug) {
    const cleanSlug = String(slug).replace(/^\/+|\/+$/g, '')
    href = cleanSlug === 'home' ? '/?preview=true' : `/${cleanSlug}?preview=true`
  }

  const handleOpenLivePreview = (e: React.MouseEvent) => {
    e.preventDefault()
    if (typeof window !== 'undefined') {
      window.open(href, '_blank')
    }
  }

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', verticalAlign: 'middle' }}>
      <a
        href={href}
        onClick={handleOpenLivePreview}
        id="custom-preview-button"
        title="Preview Live Page in New Tab"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '0 14px',
          height: '35px',
          borderRadius: '6px',
          textDecoration: 'none',
          fontWeight: 600,
          fontSize: '13px',
          color: '#124B41',
          backgroundColor: '#E8F3F1',
          border: '1px solid #C2DFDA',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
        }}
      >
        <ExternalLink size={14} strokeWidth={2.2} />
        <span>Live Preview</span>
      </a>
    </div>
  )
}

export default CustomPreviewButton

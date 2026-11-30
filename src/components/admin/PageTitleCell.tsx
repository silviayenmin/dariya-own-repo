'use client'

import React from 'react'
import Link from 'next/link'
import type { DefaultCellComponentProps } from 'payload'

const THEME_PRIMARY = '#124B41'
const THEME_TINT_BG = '#E8F3F1'
const THEME_TINT_BORDER = '#C2DFDA'

export const PageTitleCell: React.FC<DefaultCellComponentProps> = ({ cellData, rowData }) => {
  const row = (rowData || {}) as Record<string, any>
  const pageId = row.id
  const title = (typeof cellData === 'string' && cellData) || row.title || 'Untitled Page'
  const rawSlug = typeof row.slug === 'string' ? row.slug : ''
  const cleanSlug = rawSlug.trim().replace(/^\/+|\/+$/g, '')
  const isHomepage = cleanSlug === 'home'
  const editHref = pageId ? `/admin/collections/pages/${pageId}` : '#'

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', minWidth: 0 }}>
      <Link
        href={editHref}
        style={{
          fontWeight: 600,
          fontSize: '14px',
          color: '#0F172A',
          textDecoration: 'none',
          lineHeight: 1.3,
        }}
      >
        {title}
      </Link>

      {isHomepage && (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '2px 7px',
            borderRadius: '5px',
            backgroundColor: THEME_TINT_BG,
            border: `1px solid ${THEME_TINT_BORDER}`,
            color: THEME_PRIMARY,
            fontSize: '10px',
            fontWeight: 700,
            letterSpacing: '0.04em',
            lineHeight: 1.2,
          }}
        >
          HOMEPAGE
        </span>
      )}
    </div>
  )
}

export default PageTitleCell

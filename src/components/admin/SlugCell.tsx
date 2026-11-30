'use client'

import React from 'react'
import { useListQuery } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'

export const SlugCell: React.FC<DefaultCellComponentProps> = ({ cellData, rowData }) => {
  const { collectionSlug } = useListQuery()
  const row = (rowData || {}) as Record<string, any>
  const rawSlug =
    typeof cellData === 'string'
      ? cellData
      : typeof row.slug === 'string'
        ? row.slug
        : ''

  const cleanSlug = rawSlug.trim().replace(/^\/+|\/+$/g, '')
  const formattedPath = !cleanSlug || cleanSlug === 'home' ? '/' : `/${cleanSlug}`

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px 8px',
        borderRadius: '6px',
        backgroundColor: '#F1F5F9',
        border: '1px solid #E2E8F0',
        color: '#334155',
        fontFamily: 'monospace',
        fontSize: '12px',
        fontWeight: 500,
        maxWidth: '220px',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}
      title={formattedPath}
    >
      {formattedPath}
    </span>
  )
}

export default SlugCell

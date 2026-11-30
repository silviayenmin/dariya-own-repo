'use client'

import React from 'react'
import { DefaultCell } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'

export const CreatedByCell: React.FC<DefaultCellComponentProps> = (props) => {
  const { cellData, rowData } = props
  const value = cellData ?? (rowData as Record<string, any> | undefined)?.createdBy

  const userIcon = (
    <svg
      className="mz-created-by-icon"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#64748b"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, marginRight: '6px' }}
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )

  const badgeStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    fontSize: '13px',
    color: '#334155',
    cursor: 'default',
    userSelect: 'none',
  }

  // Previously created/seeded documents without an author -> display "Yenmin" (Super Admin)
  if (!value || (Array.isArray(value) && value.length === 0)) {
    return (
      <span className="mz-created-by-badge is-user" style={badgeStyle} title="Yenmin (Super Admin)">
        {userIcon}
        <span>Yenmin</span>
      </span>
    )
  }

  // If value is an already populated user object
  if (typeof value === 'object' && !Array.isArray(value)) {
    const user = value as Record<string, any>
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim()
    const displayName = fullName || user.name || user.email || user.username

    if (displayName) {
      return (
        <span className="mz-created-by-badge is-user" style={badgeStyle}>
          {userIcon}
          <span>{displayName}</span>
        </span>
      )
    }
  }

  // If value is an ID or relation reference, let Payload's DefaultCell resolve the relationship title
  return (
    <span className="mz-created-by-badge is-user" style={badgeStyle}>
      {userIcon}
      <DefaultCell {...props} />
    </span>
  )
}

export default CreatedByCell

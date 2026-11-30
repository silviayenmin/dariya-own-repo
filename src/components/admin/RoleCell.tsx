'use client'

import React from 'react'

interface RoleCellProps {
  cellData?: string
  rowData?: any
}

const ROLE_CONFIG: Record<
  string,
  { label: string; icon: string; bg: string; text: string; border: string; glow: string }
> = {
  admin: {
    label: 'Super Admin',
    icon: 'ðŸ‘‘',
    bg: '#f3e8ff',
    text: '#6b21a8',
    border: '#d8b4fe',
    glow: 'rgba(168, 85, 247, 0.15)',
  },
  publisher: {
    label: 'Publisher',
    icon: 'ðŸ“¢',
    bg: '#e0f2fe',
    text: '#0369a1',
    border: '#7dd3fc',
    glow: 'rgba(14, 165, 233, 0.15)',
  },
  editor: {
    label: 'Publisher',
    icon: 'ðŸ“¢',
    bg: '#e0f2fe',
    text: '#0369a1',
    border: '#7dd3fc',
    glow: 'rgba(14, 165, 233, 0.15)',
  },
  author: {
    label: 'Content Author',
    icon: 'ðŸ“',
    bg: '#dcfce7',
    text: '#15803d',
    border: '#86efac',
    glow: 'rgba(34, 197, 94, 0.15)',
  },
  admissions: {
    label: 'Operations Manager',
    icon: 'ðŸ’¼',
    bg: '#e8f3f1',
    text: '#0D3831',
    border: '#bfdbfe',
    glow: 'rgba(18, 75, 65, 0.15)',
  },
}

export const RoleCell: React.FC<RoleCellProps> = ({ cellData }) => {
  const role = (cellData || 'publisher').toLowerCase()
  const config = ROLE_CONFIG[role] || {
    label: role,
    icon: 'ðŸ‘¤',
    bg: '#f1f5f9',
    text: '#475569',
    border: '#cbd5e1',
    glow: 'transparent',
  }

  return (
    <span
      className={`payload-role-badge payload-role-badge--${role}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '3px 10px',
        borderRadius: '9999px',
        fontSize: '12px',
        fontWeight: 600,
        backgroundColor: config.bg,
        color: config.text,
        border: `1px solid ${config.border}`,
        boxShadow: `0 1px 3px ${config.glow}`,
        whiteSpace: 'nowrap',
        letterSpacing: '0.01em',
      }}
    >
      <span style={{ fontSize: '13px', lineHeight: 1 }}>{config.icon}</span>
      <span>{config.label}</span>
    </span>
  )
}

export default RoleCell


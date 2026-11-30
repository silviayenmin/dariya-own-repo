'use client'

import React from 'react'

interface UserStatusCellProps {
  cellData?: string
  rowData?: any
}

export const UserStatusCell: React.FC<UserStatusCellProps> = ({ cellData, rowData }) => {
  const status = (cellData || rowData?.status || 'active').toLowerCase()
  const isActive = status === 'active'

  return (
    <span
      className={`payload-status-badge payload-status-badge--${isActive ? 'active' : 'inactive'}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '3px 10px',
        borderRadius: '9999px',
        fontSize: '12px',
        fontWeight: 600,
        backgroundColor: isActive ? '#ecfdf5' : '#f1f5f9',
        color: isActive ? '#047857' : '#64748b',
        border: `1px solid ${isActive ? '#a7f3d0' : '#cbd5e1'}`,
        boxShadow: isActive ? '0 1px 3px rgba(16, 185, 129, 0.12)' : 'none',
        whiteSpace: 'nowrap',
        letterSpacing: '0.01em',
      }}
    >
      <span
        style={{
          width: '7px',
          height: '7px',
          borderRadius: '50%',
          backgroundColor: isActive ? '#10b981' : '#94a3b8',
        }}
      />
      <span>{isActive ? 'Active' : 'Inactive'}</span>
    </span>
  )
}

export default UserStatusCell


'use client'

import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { useListQuery } from '@payloadcms/ui'
import {
  AlertTriangle,
  Copy,
  ExternalLink,
  Loader2,
  MoreVertical,
  Pencil,
  Trash2,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import type { DefaultCellComponentProps } from 'payload'

const THEME_PRIMARY = '#124B41'
const THEME_TINT_BG = '#E8F3F1'

export const DocumentRowActionsCell: React.FC<DefaultCellComponentProps> = ({ rowData }) => {
  const router = useRouter()
  const { collectionSlug, refineListData } = useListQuery()
  const activeCollection = collectionSlug || 'pages'

  const row = (rowData || {}) as Record<string, any>
  const docId = row.id
  const docTitle = row.title || 'this item'
  const rawSlug = typeof row.slug === 'string' ? row.slug : ''
  const cleanSlug = rawSlug.trim().replace(/^\/+|\/+$/g, '')
  const livePath = cleanSlug === 'home' || !cleanSlug ? '/' : `/${cleanSlug}`
  const previewPath = `${livePath}${livePath.includes('?') ? '&' : '?'}preview=true`

  const [menuOpen, setMenuOpen] = useState(false)
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 })
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const toggleMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (menuOpen) {
      setMenuOpen(false)
      return
    }

    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      const menuWidth = 185
      const top = rect.bottom + window.scrollY + 6
      const left = Math.max(12, rect.right + window.scrollX - menuWidth)
      setMenuPos({ top, left })
    }
    setMenuOpen(true)
  }

  useEffect(() => {
    if (!menuOpen) return

    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false)
      }
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [menuOpen])

  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setMenuOpen(false)
    if (docId) {
      router.push(`/admin/collections/${activeCollection}/${docId}`)
    }
  }

  const handleOpenLive = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setMenuOpen(false)
    if (typeof window !== 'undefined') {
      window.open(livePath, '_blank', 'noopener,noreferrer')
    }
  }

  const handleLivePreview = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setMenuOpen(false)
    if (typeof window !== 'undefined') {
      window.open(previewPath, '_blank', 'noopener,noreferrer')
    }
  }

  const handleCopyLink = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setMenuOpen(false)
    if (typeof window !== 'undefined' && navigator.clipboard) {
      const fullUrl = `${window.location.origin}${livePath}`
      navigator.clipboard.writeText(fullUrl).then(
        () => toast.success(`Link copied: ${fullUrl}`),
        () => toast.error('Could not copy link to clipboard'),
      )
    }
  }

  const promptDelete = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setMenuOpen(false)
    setConfirmDeleteOpen(true)
  }

  const handleExecuteDelete = async () => {
    if (!docId) return
    setIsDeleting(true)
    try {
      const res = await fetch(`/api/${activeCollection}/${docId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      })
      if (!res.ok) {
        const errorData = await res.json().catch(() => null)
        throw new Error(errorData?.errors?.[0]?.message || 'Delete operation failed')
      }
      toast.success(`Deleted "${docTitle}"`)
      setConfirmDeleteOpen(false)
      if (typeof refineListData === 'function') {
        await (refineListData as any)({})
      }
      router.refresh()
    } catch (err: any) {
      toast.error(err?.message || 'Could not delete page')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div style={{ position: 'relative', display: 'inline-flex', justifyContent: 'flex-end', width: '100%' }}>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleMenu}
        aria-label="Actions menu"
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '6px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid #E2E8F0',
          backgroundColor: menuOpen ? THEME_TINT_BG : '#FFFFFF',
          color: menuOpen ? THEME_PRIMARY : '#64748B',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
        }}
      >
        <MoreVertical size={16} strokeWidth={2} />
      </button>

      {/* Floating Action Menu */}
      {menuOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'absolute',
              top: `${menuPos.top}px`,
              left: `${menuPos.left}px`,
              width: '185px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.15), 0 8px 10px -6px rgba(15, 23, 42, 0.08)',
              padding: '6px',
              zIndex: 9999,
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
            }}
          >
            <button
              type="button"
              onClick={handleEdit}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                width: '100%',
                padding: '8px 10px',
                borderRadius: '6px',
                border: 'none',
                background: 'transparent',
                color: '#0F172A',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer',
                textAlign: 'left',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Pencil size={14} color="#64748B" />
              <span>Edit Page</span>
            </button>

            <button
              type="button"
              onClick={handleLivePreview}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                width: '100%',
                padding: '8px 10px',
                borderRadius: '6px',
                border: 'none',
                background: 'transparent',
                color: '#0F172A',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer',
                textAlign: 'left',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <ExternalLink size={14} color="#64748B" />
              <span>Preview</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                width: '100%',
                padding: '8px 10px',
                borderRadius: '6px',
                border: 'none',
                background: 'transparent',
                color: '#0F172A',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer',
                textAlign: 'left',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Copy size={14} color="#64748B" />
              <span>Copy URL</span>
            </button>

            <div style={{ height: '1px', backgroundColor: '#E2E8F0', margin: '4px 0' }} />

            <button
              type="button"
              onClick={promptDelete}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                width: '100%',
                padding: '8px 10px',
                borderRadius: '6px',
                border: 'none',
                background: 'transparent',
                color: '#DC2626',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer',
                textAlign: 'left',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FEF2F2')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Trash2 size={14} color="#DC2626" />
              <span>Delete Page</span>
            </button>
          </div>,
          document.body,
        )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.45)',
              backdropFilter: 'blur(3px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 99999,
              padding: '16px',
            }}
            onClick={() => !isDeleting && setConfirmDeleteOpen(false)}
          >
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                maxWidth: '420px',
                width: '100%',
                padding: '24px',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    backgroundColor: '#FEF2F2',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#DC2626',
                    flexShrink: 0,
                  }}
                >
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#0F172A' }}>
                    Delete Page
                  </h3>
                  <p style={{ margin: '2px 0 0 0', fontSize: '13px', color: '#64748B' }}>
                    Are you sure you want to delete &ldquo;{docTitle}&rdquo;?
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setConfirmDeleteOpen(false)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '6px',
                    border: '1px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleExecuteDelete}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#DC2626',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: isDeleting ? 'not-allowed' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  {isDeleting && <Loader2 size={14} className="animate-spin" />}
                  <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}

export default DocumentRowActionsCell

'use client'

import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import {
  MoreVertical,
  Eye,
  Pencil,
  UserCheck,
  UserX,
  Trash2,
  Mail,
  Loader2,
  AlertTriangle,
  X,
  ShieldAlert,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@payloadcms/ui'

interface UserRowActionsCellProps {
  cellData?: any
  rowData?: any
}

type ModalType = 'none' | 'view' | 'activate' | 'deactivate' | 'delete' | 'resend'

export const UserRowActionsCell: React.FC<UserRowActionsCellProps> = ({ rowData }) => {
  const router = useRouter()
  const { user: currentUser } = useAuth()

  // Extract row user data
  const userId = rowData?.id
  const firstName = rowData?.firstName || ''
  const lastName = rowData?.lastName || ''
  const email = rowData?.email || ''
  const mobileNumber = rowData?.mobileNumber || ''
  const role = rowData?.role || 'publisher'
  const currentStatus = (rowData?.status || 'active').toLowerCase()
  const createdAt = rowData?.createdAt
  const updatedAt = rowData?.updatedAt

  const fullName = `${firstName}${lastName ? ` ${lastName}` : ''}`.trim() || email || 'User'
  const isSelf = currentUser && String(currentUser.id) === String(userId)

  // Local status tracking for immediate reactive row update
  const [localStatus, setLocalStatus] = useState<string>(currentStatus)
  const [isDeleted, setIsDeleted] = useState(false)

  // Menu Dropdown state
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  // Modal State
  const [activeModal, setActiveModal] = useState<ModalType>('none')
  const [processing, setProcessing] = useState(false)

  // Sync prop changes
  useEffect(() => {
    if (rowData?.status) {
      setLocalStatus(rowData.status.toLowerCase())
    }
  }, [rowData?.status])

  // Toggle Dropdown
  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()

    if (menuOpen) {
      setMenuOpen(false)
      return
    }

    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      const top = rect.bottom + window.scrollY + 6
      const left = Math.max(10, rect.right + window.scrollX - 190)
      setMenuPos({ top, left })
    }
    setMenuOpen(true)
  }

  // Close menu on click outside or escape key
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

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  // Close modal on Escape key
  useEffect(() => {
    if (activeModal === 'none') return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !processing) {
        setActiveModal('none')
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [activeModal, processing])

  // Open modal and close menu
  const openModal = (type: ModalType, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation()
      e.preventDefault()
    }
    setMenuOpen(false)
    setActiveModal(type)
  }

  // Handle Edit Navigation
  const handleEdit = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation()
      e.preventDefault()
    }
    setMenuOpen(false)
    router.push(`/admin/collections/users/${userId}`)
  }

  // Execute Activate / Deactivate
  const handleStatusChange = async (newStatus: 'active' | 'inactive') => {
    if (processing) return
    setProcessing(true)

    try {
      const res = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })

      const data = await res.json().catch(() => ({}))

      if (res.ok && data.success) {
        setLocalStatus(newStatus)
        toast.success(
          newStatus === 'active'
            ? `User "${fullName}" activated successfully.`
            : `User "${fullName}" deactivated successfully.`
        )
        setActiveModal('none')
        router.refresh()
      } else {
        toast.error(data.error || `Failed to ${newStatus === 'active' ? 'activate' : 'deactivate'} user.`)
      }
    } catch (err: any) {
      toast.error(err?.message || 'A network error occurred while updating status.')
    } finally {
      setProcessing(false)
    }
  }

  // Execute Delete
  const handleDelete = async () => {
    if (processing) return
    setProcessing(true)

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      })

      const data = await res.json().catch(() => ({}))

      if (res.ok && data.success) {
        setIsDeleted(true)
        toast.success(`User "${fullName}" deleted successfully.`)
        setActiveModal('none')
        router.refresh()
      } else {
        toast.error(data.error || 'Failed to delete user.')
      }
    } catch (err: any) {
      toast.error(err?.message || 'A network error occurred while deleting user.')
    } finally {
      setProcessing(false)
    }
  }

  // Execute Resend Setup Email
  const handleResendSetup = async () => {
    if (processing) return
    setProcessing(true)

    try {
      const res = await fetch(`/api/admin/users/${userId}/resend-setup`, {
        method: 'POST',
      })

      const data = await res.json().catch(() => ({}))

      if (res.ok && data.success) {
        toast.success(`Password setup email sent to ${email} successfully.`)
        setActiveModal('none')
      } else {
        toast.error(data.error || 'Failed to resend password setup email.')
      }
    } catch (err: any) {
      toast.error(err?.message || 'A network error occurred while sending setup email.')
    } finally {
      setProcessing(false)
    }
  }

  if (isDeleted) {
    return (
      <span className="mz-user-deleted-tag" style={{ color: '#94a3b8', fontSize: '12px', fontStyle: 'italic' }}>
        Deleted
      </span>
    )
  }

  const isActive = localStatus === 'active'

  return (
    <div
      className="mz-user-actions-cell"
      onClick={(e) => e.stopPropagation()}
      style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
    >
      {/* Three-Dot Action Menu Button */}
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Actions for ${fullName}`}
        aria-haspopup="true"
        aria-expanded={menuOpen}
        onClick={toggleMenu}
        className={`mz-user-action-trigger-btn ${menuOpen ? 'is-active' : ''}`}
        title="More actions"
      >
        <MoreVertical size={16} />
      </button>

      {/* PORTAL DROPDOWN MENU */}
      {menuOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            className="mz-user-action-dropdown"
            style={{
              position: 'absolute',
              top: `${menuPos.top}px`,
              left: `${menuPos.left}px`,
              zIndex: 99999,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 1. View User */}
            <button
              type="button"
              className="mz-user-action-item"
              onClick={(e) => openModal('view', e)}
            >
              <Eye size={15} className="mz-action-icon mz-action-icon--view" />
              <span>View Details</span>
            </button>

            {/* 2. Edit User */}
            <button
              type="button"
              className="mz-user-action-item"
              onClick={handleEdit}
            >
              <Pencil size={15} className="mz-action-icon mz-action-icon--edit" />
              <span>Edit User</span>
            </button>

            {/* 3. Dynamic Activate / Deactivate */}
            {isActive ? (
              <button
                type="button"
                className="mz-user-action-item mz-user-action-item--deactivate"
                disabled={Boolean(isSelf)}
                title={isSelf ? 'You cannot deactivate your own account' : undefined}
                onClick={(e) => {
                  if (isSelf) {
                    toast.error('You cannot deactivate your own account.')
                    return
                  }
                  openModal('deactivate', e)
                }}
              >
                <UserX size={15} className="mz-action-icon mz-action-icon--deactivate" />
                <span>Deactivate User</span>
              </button>
            ) : (
              <button
                type="button"
                className="mz-user-action-item mz-user-action-item--activate"
                onClick={(e) => openModal('activate', e)}
              >
                <UserCheck size={15} className="mz-action-icon mz-action-icon--activate" />
                <span>Activate User</span>
              </button>
            )}

            {/* 4. Resend Password Setup Link */}
            <button
              type="button"
              className="mz-user-action-item"
              onClick={(e) => openModal('resend', e)}
            >
              <Mail size={15} className="mz-action-icon mz-action-icon--mail" />
              <span>Resend Setup Email</span>
            </button>

            <div className="mz-action-divider" />

            {/* 5. Delete User */}
            <button
              type="button"
              className="mz-user-action-item mz-user-action-item--delete"
              disabled={Boolean(isSelf)}
              title={isSelf ? 'You cannot delete your own account' : undefined}
              onClick={(e) => {
                if (isSelf) {
                  toast.error('You cannot delete your own account.')
                  return
                }
                openModal('delete', e)
              }}
            >
              <Trash2 size={15} className="mz-action-icon mz-action-icon--delete" />
              <span>Delete User</span>
            </button>
          </div>,
          document.body
        )}

      {/* =========================================================================
          CONFIRMATION & VIEW MODALS (Rendered via React Portal)
         ========================================================================= */}
      {activeModal !== 'none' &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="mz-user-modal-overlay"
            onClick={() => {
              if (!processing) setActiveModal('none')
            }}
          >
            {/* 1. VIEW USER MODAL (READ-ONLY) */}
            {activeModal === 'view' && (
              <div
                className="mz-user-modal-card mz-user-modal-card--view"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-labelledby="mz-view-user-title"
              >
                <div className="mz-user-modal-header">
                  <div className="mz-modal-header-left">
                    <div className="mz-modal-icon-badge mz-modal-icon-badge--blue">
                      <Eye size={18} />
                    </div>
                    <div>
                      <h3 id="mz-view-user-title" className="mz-user-modal-title">
                        User Details
                      </h3>
                      <p className="mz-user-modal-subtitle">Read-only account profile overview</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="mz-user-modal-close-btn"
                    onClick={() => setActiveModal('none')}
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="mz-user-modal-body">
                  <div className="mz-view-user-profile-header">
                    <div className="mz-view-avatar">
                      {(firstName[0] || '').toUpperCase()}
                      {(lastName[0] || '').toUpperCase()}
                    </div>
                    <div className="mz-view-profile-info">
                      <h4 className="mz-view-user-name">{fullName}</h4>
                      <p className="mz-view-user-email">{email}</p>
                    </div>
                  </div>

                  <div className="mz-view-details-grid">
                    <div className="mz-view-detail-item">
                      <span className="mz-view-label">Role</span>
                      <span className="mz-view-value">
                        <span className={`payload-role-badge payload-role-badge--${role}`}>
                          {role === 'admin'
                            ? '👑 Super Admin'
                            : role === 'publisher' || role === 'editor'
                              ? '📢 Publisher'
                              : role === 'author'
                                ? '📝 Content Author'
                                : role === 'admissions'
                                  ? '🎓 Admission Officer'
                                  : role}
                        </span>
                      </span>
                    </div>

                    <div className="mz-view-detail-item">
                      <span className="mz-view-label">Account Status</span>
                      <span className="mz-view-value">
                        <span className={`payload-status-badge payload-status-badge--${isActive ? 'active' : 'inactive'}`}>
                          <span
                            style={{
                              width: '7px',
                              height: '7px',
                              borderRadius: '50%',
                              backgroundColor: isActive ? '#10b981' : '#94a3b8',
                              display: 'inline-block',
                              marginRight: '6px',
                            }}
                          />
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                      </span>
                    </div>

                    <div className="mz-view-detail-item">
                      <span className="mz-view-label">User ID</span>
                      <span className="mz-view-value mz-mono-value">#{userId}</span>
                    </div>

                    <div className="mz-view-detail-item">
                      <span className="mz-view-label">Password Setup</span>
                      <span className="mz-view-value" style={{ color: '#059669', fontSize: '12.5px' }}>
                        ✓ Automated Email Setup
                      </span>
                    </div>

                    {mobileNumber && (
                      <div className="mz-view-detail-item">
                        <span className="mz-view-label">Mobile Number</span>
                        <span className="mz-view-value mz-mono-value">{mobileNumber}</span>
                      </div>
                    )}

                    {createdAt && (
                      <div className="mz-view-detail-item">
                        <span className="mz-view-label">Account Created</span>
                        <span className="mz-view-value">
                          {new Date(createdAt).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </span>
                      </div>
                    )}

                    {updatedAt && (
                      <div className="mz-view-detail-item">
                        <span className="mz-view-label">Last Updated</span>
                        <span className="mz-view-value">
                          {new Date(updatedAt).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mz-user-modal-footer">
                  <button
                    type="button"
                    className="mz-modal-btn mz-modal-btn--secondary"
                    onClick={() => setActiveModal('none')}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    className="mz-modal-btn mz-modal-btn--primary"
                    onClick={handleEdit}
                  >
                    <Pencil size={15} />
                    <span>Edit User</span>
                  </button>
                </div>
              </div>
            )}

            {/* 2. ACTIVATE USER CONFIRMATION MODAL */}
            {activeModal === 'activate' && (
              <div
                className="mz-user-modal-card mz-user-modal-card--confirm"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-labelledby="mz-activate-user-title"
              >
                <div className="mz-user-modal-header">
                  <div className="mz-modal-header-left">
                    <div className="mz-modal-icon-badge mz-modal-icon-badge--green">
                      <UserCheck size={20} />
                    </div>
                    <div>
                      <h3 id="mz-activate-user-title" className="mz-user-modal-title">
                        Activate User
                      </h3>
                      <p className="mz-user-modal-subtitle">Confirm account activation</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="mz-user-modal-close-btn"
                    disabled={processing}
                    onClick={() => setActiveModal('none')}
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="mz-user-modal-body">
                  <p className="mz-modal-confirm-message">
                    Are you sure you want to activate <strong>{fullName}</strong> ({email})?
                  </p>
                  <p className="mz-modal-confirm-note">
                    Activating this user will allow them to log in to the management portal and access CMS features based on their assigned role.
                  </p>
                </div>

                <div className="mz-user-modal-footer">
                  <button
                    type="button"
                    className="mz-modal-btn mz-modal-btn--secondary"
                    disabled={processing}
                    onClick={() => setActiveModal('none')}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="mz-modal-btn mz-modal-btn--success"
                    disabled={processing}
                    onClick={() => handleStatusChange('active')}
                  >
                    {processing ? (
                      <>
                        <Loader2 size={16} className="mz-spinner" />
                        <span>Activating...</span>
                      </>
                    ) : (
                      <>
                        <UserCheck size={16} />
                        <span>Confirm Activate</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* 3. DEACTIVATE USER CONFIRMATION MODAL */}
            {activeModal === 'deactivate' && (
              <div
                className="mz-user-modal-card mz-user-modal-card--confirm"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-labelledby="mz-deactivate-user-title"
              >
                <div className="mz-user-modal-header">
                  <div className="mz-modal-header-left">
                    <div className="mz-modal-icon-badge mz-modal-icon-badge--amber">
                      <UserX size={20} />
                    </div>
                    <div>
                      <h3 id="mz-deactivate-user-title" className="mz-user-modal-title">
                        Deactivate User
                      </h3>
                      <p className="mz-user-modal-subtitle">Temporarily suspend account access</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="mz-user-modal-close-btn"
                    disabled={processing}
                    onClick={() => setActiveModal('none')}
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="mz-user-modal-body">
                  <p className="mz-modal-confirm-message">
                    Are you sure you want to deactivate <strong>{fullName}</strong> ({email})?
                  </p>
                  <p className="mz-modal-confirm-note">
                    The user will immediately lose access to sign in to the portal. You can reactivate their account at any time.
                  </p>
                </div>

                <div className="mz-user-modal-footer">
                  <button
                    type="button"
                    className="mz-modal-btn mz-modal-btn--secondary"
                    disabled={processing}
                    onClick={() => setActiveModal('none')}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="mz-modal-btn mz-modal-btn--warning"
                    disabled={processing}
                    onClick={() => handleStatusChange('inactive')}
                  >
                    {processing ? (
                      <>
                        <Loader2 size={16} className="mz-spinner" />
                        <span>Deactivating...</span>
                      </>
                    ) : (
                      <>
                        <UserX size={16} />
                        <span>Confirm Deactivate</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* 4. DELETE USER CONFIRMATION MODAL */}
            {activeModal === 'delete' && (
              <div
                className="mz-user-modal-card mz-user-modal-card--confirm"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-labelledby="mz-delete-user-title"
              >
                <div className="mz-user-modal-header">
                  <div className="mz-modal-header-left">
                    <div className="mz-modal-icon-badge mz-modal-icon-badge--red">
                      <AlertTriangle size={20} />
                    </div>
                    <div>
                      <h3 id="mz-delete-user-title" className="mz-user-modal-title">
                        Delete User
                      </h3>
                      <p className="mz-user-modal-subtitle">Permanent deletion warning</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="mz-user-modal-close-btn"
                    disabled={processing}
                    onClick={() => setActiveModal('none')}
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="mz-user-modal-body">
                  <p className="mz-modal-confirm-message">
                    Are you sure you want to delete <strong>{fullName}</strong> ({email})?
                  </p>
                  <div className="mz-modal-danger-box">
                    <ShieldAlert size={18} className="mz-danger-icon" />
                    <span>This action cannot be undone. All access and credentials associated with this account will be permanently removed.</span>
                  </div>
                </div>

                <div className="mz-user-modal-footer">
                  <button
                    type="button"
                    className="mz-modal-btn mz-modal-btn--secondary"
                    disabled={processing}
                    onClick={() => setActiveModal('none')}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="mz-modal-btn mz-modal-btn--danger"
                    disabled={processing}
                    onClick={handleDelete}
                  >
                    {processing ? (
                      <>
                        <Loader2 size={16} className="mz-spinner" />
                        <span>Deleting...</span>
                      </>
                    ) : (
                      <>
                        <Trash2 size={16} />
                        <span>Confirm Delete</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* 5. RESEND SETUP EMAIL MODAL */}
            {activeModal === 'resend' && (
              <div
                className="mz-user-modal-card mz-user-modal-card--confirm"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-labelledby="mz-resend-user-title"
              >
                <div className="mz-user-modal-header">
                  <div className="mz-modal-header-left">
                    <div className="mz-modal-icon-badge mz-modal-icon-badge--blue">
                      <Mail size={20} />
                    </div>
                    <div>
                      <h3 id="mz-resend-user-title" className="mz-user-modal-title">
                        Resend Setup Email
                      </h3>
                      <p className="mz-user-modal-subtitle">Dispatch fresh password setup link</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="mz-user-modal-close-btn"
                    disabled={processing}
                    onClick={() => setActiveModal('none')}
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="mz-user-modal-body">
                  <p className="mz-modal-confirm-message">
                    Send a new password setup email to <strong>{fullName}</strong> ({email})?
                  </p>
                  <p className="mz-modal-confirm-note">
                    A secure, single-use link valid for 24 hours will be sent to the user's email address so they can set up their password.
                  </p>
                </div>

                <div className="mz-user-modal-footer">
                  <button
                    type="button"
                    className="mz-modal-btn mz-modal-btn--secondary"
                    disabled={processing}
                    onClick={() => setActiveModal('none')}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="mz-modal-btn mz-modal-btn--primary"
                    disabled={processing}
                    onClick={handleResendSetup}
                  >
                    {processing ? (
                      <>
                        <Loader2 size={16} className="mz-spinner" />
                        <span>Sending Email...</span>
                      </>
                    ) : (
                      <>
                        <Mail size={16} />
                        <span>Dispatch Setup Email</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>,
          document.body
        )}
    </div>
  )
}

export default UserRowActionsCell


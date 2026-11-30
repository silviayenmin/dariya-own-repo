'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Mail,
  ShieldCheck,
  Send,
  RefreshCw,
} from 'lucide-react'
import { toast } from 'sonner'
import type { UserRole } from '@/access/roles'

export interface UserFormInitialData {
  id?: number | string
  firstName?: string
  lastName?: string
  email?: string
  mobileNumber?: string
  role?: UserRole
  status?: string
}

export interface UserFormViewProps {
  mode: 'create' | 'edit'
  initialData?: UserFormInitialData | null
  userId?: string
}

interface RoleOption {
  value: UserRole
  title: string
  description: string
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    value: 'admin',
    title: 'Super Admin',
    description: 'Full system control: user management, global settings, and all CMS collections.',
  },
  {
    value: 'publisher',
    title: 'Publisher',
    description: 'Can create, edit, publish, and delete all pages, news circulars, and media collections.',
  },
  {
    value: 'author',
    title: 'Content Author',
    description: 'Can create content and drafts, but can only edit documents they personally created.',
  },
  {
    value: 'admissions',
    title: 'Operations Manager',
    description: 'Specialized access to administrative records, operational data, and submissions.',
  },
]

export const UserFormView: React.FC<UserFormViewProps> = ({
  mode,
  initialData,
  userId,
}) => {
  const router = useRouter()
  const isEdit = mode === 'edit'

  // Form Fields State
  const [firstName, setFirstName] = useState(initialData?.firstName || '')
  const [lastName, setLastName] = useState(initialData?.lastName || '')
  const [email, setEmail] = useState(initialData?.email || '')
  const [mobileNumber, setMobileNumber] = useState(initialData?.mobileNumber || '')
  const [role, setRole] = useState<UserRole>(initialData?.role || 'publisher')
  const [status, setStatus] = useState<string>(initialData?.status || 'active')

  // UI state
  const [loading, setLoading] = useState(false)
  const [fetchingUser, setFetchingUser] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [createdUserId, setCreatedUserId] = useState<string | number | null>(null)
  const [emailDeliveryWarning, setEmailDeliveryWarning] = useState<string | null>(null)
  const [resendingEmail, setResendingEmail] = useState(false)

  // In edit mode: if initialData wasn't pre-populated, fetch user data via REST API
  useEffect(() => {
    if (isEdit && userId && (!initialData || !initialData.email)) {
      setFetchingUser(true)
      fetch(`/api/admin/users/${userId}`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data && data.success && data.user) {
            const u = data.user
            if (u.firstName) setFirstName(u.firstName)
            if (u.lastName) setLastName(u.lastName)
            if (u.email) setEmail(u.email)
            if (u.mobileNumber) setMobileNumber(u.mobileNumber)
            if (u.role) setRole(u.role)
            if (u.status) setStatus(u.status)
          }
        })
        .catch((err) => {
          console.error('Failed to fetch user:', err)
        })
        .finally(() => {
          setFetchingUser(false)
        })
    }
  }, [isEdit, userId, initialData])

  // Validation
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}
    setServerError(null)

    if (!firstName.trim()) {
      newErrors.firstName = 'First name is required.'
    }

    if (!lastName.trim()) {
      newErrors.lastName = 'Last name is required.'
    }

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      newErrors.email = 'Email address is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      newErrors.email = 'Please enter a valid email address.'
    }

    const trimmedMobile = mobileNumber.trim()
    if (trimmedMobile && !/^[+0-9\s\-()]{7,20}$/.test(trimmedMobile)) {
      newErrors.mobileNumber = 'Please enter a valid mobile number (e.g. +91 98765 43210).'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Handle Form Submission
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!validateForm()) return

    setLoading(true)
    setServerError(null)
    setSuccessMessage(null)
    setEmailDeliveryWarning(null)

    try {
      if (!isEdit) {
        // =========================================================================
        // CREATE USER (Automated Email-Based Password Setup)
        // =========================================================================
        const payload = {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim().toLowerCase(),
          mobileNumber: mobileNumber.trim() || undefined,
          role,
        }

        const res = await fetch('/api/admin/users', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        })

        const data = await res.json()

        if (!res.ok || !data.success) {
          const errMsg =
            data?.error ||
            data?.message ||
            'Failed to create user. Please check the inputs.'
          setServerError(errMsg)
          toast.error(errMsg)
          setLoading(false)
          return
        }

        if (data.user?.id) {
          setCreatedUserId(data.user.id)
        }

        if (data.emailSent === false) {
          const warnMsg =
            data.message ||
            'User created successfully, but the password setup email could not be delivered. Please verify SMTP settings and click "Resend Setup Email".'
          setEmailDeliveryWarning(warnMsg)
          toast.warning(warnMsg)
          setLoading(false)
          return
        }

        const successText =
          data.message ||
          'User created successfully. A password setup email has been sent to the registered email address.'
        setSuccessMessage(successText)
        toast.success(successText)

        setTimeout(() => {
          router.push('/admin/collections/users')
          router.refresh()
        }, 1200)
      } else {
        // =========================================================================
        // EDIT USER (Profile & Role Updates)
        // =========================================================================
        const targetId = userId || initialData?.id
        if (!targetId) {
          setServerError('Missing user ID for update.')
          setLoading(false)
          return
        }

        const payload: Record<string, any> = {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim().toLowerCase(),
          mobileNumber: mobileNumber.trim() || null,
          role,
        }

        const res = await fetch(`/api/users/${targetId}`, {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        })

        const data = await res.json()

        if (!res.ok || data.errors) {
          const errMsg =
            data?.errors?.[0]?.message ||
            data?.message ||
            'Failed to update user. Please check the inputs.'
          setServerError(errMsg)
          toast.error(errMsg)
          setLoading(false)
          return
        }

        setSuccessMessage('User updated successfully! Redirecting...')
        toast.success('User updated successfully!')
        setTimeout(() => {
          router.push('/admin/collections/users')
          router.refresh()
        }, 900)
      }
    } catch (err: any) {
      console.error('User save error:', err)
      const errText = err?.message || 'A network error occurred. Please try again.'
      setServerError(errText)
      toast.error(errText)
      setLoading(false)
    }
  }

  // Resend Setup Email Handler
  const handleResendSetupEmail = async () => {
    const targetId = userId || createdUserId || initialData?.id
    if (!targetId) {
      toast.error('No user found to send setup email to.')
      return
    }

    setResendingEmail(true)
    try {
      const res = await fetch(`/api/admin/users/${targetId}/resend-setup`, {
        method: 'POST',
      })
      const data = await res.json().catch(() => ({}))

      if (res.ok && data.success) {
        toast.success(`Password setup email sent to ${email} successfully!`)
        setEmailDeliveryWarning(null)
        setSuccessMessage('Password setup email has been dispatched successfully.')
      } else {
        toast.error(data.error || 'Failed to dispatch setup email. Please verify SMTP settings.')
      }
    } catch (err: any) {
      toast.error(err?.message || 'A network error occurred.')
    } finally {
      setResendingEmail(false)
    }
  }

  return (
    <div className="mz-user-screen-container">
      {/* =========================================================================
          TOP HEADER BAR
         ========================================================================= */}
      <div className="mz-user-header">
        <div className="mz-user-header-left">
          <Link href="/admin/collections/users" className="mz-back-link">
            <ArrowLeft size={16} />
            <span>Back to Users</span>
          </Link>

          <h1 className="mz-user-title">
            {isEdit ? 'Edit User' : 'Create New User'}
          </h1>
          <p className="mz-user-subtitle">
            {isEdit
              ? 'Update user credentials, profile information, and role-based permissions.'
              : 'Add a new staff member. An automated, single-use password setup link will be dispatched to their email.'}
          </p>
        </div>

        <div className="mz-user-header-actions">
          <button
            type="button"
            className="mz-btn-cancel"
            disabled={loading}
            onClick={() => router.push('/admin/collections/users')}
          >
            Cancel
          </button>
          <button
            type="button"
            className="mz-btn-submit"
            disabled={loading || fetchingUser}
            onClick={() => handleSubmit()}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="mz-spinner" />
                <span>{isEdit ? 'Saving...' : 'Creating...'}</span>
              </>
            ) : isEdit ? (
              'Save Changes'
            ) : (
              'Create User'
            )}
          </button>
        </div>
      </div>

      {/* =========================================================================
          ALERTS (Server Error / Success / Email Warning)
         ========================================================================= */}
      {serverError && (
        <div className="mz-user-alert mz-user-alert--error">
          <AlertCircle size={18} />
          <span>{serverError}</span>
        </div>
      )}

      {emailDeliveryWarning && (
        <div className="mz-user-alert mz-user-alert--warning" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertCircle size={18} />
            <span>{emailDeliveryWarning}</span>
          </div>
          <button
            type="button"
            className="mz-btn-resend-inline"
            disabled={resendingEmail}
            onClick={handleResendSetupEmail}
          >
            {resendingEmail ? (
              <>
                <Loader2 size={14} className="mz-spinner" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <RefreshCw size={14} />
                <span>Resend Setup Email</span>
              </>
            )}
          </button>
        </div>
      )}

      {successMessage && (
        <div className="mz-user-alert mz-user-alert--success">
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}

      {fetchingUser && (
        <div className="mz-user-loading-indicator">
          <Loader2 size={24} className="mz-spinner" />
          <span>Loading user details...</span>
        </div>
      )}

      {/* =========================================================================
          TWO-COLUMN MAIN CONTENT
         ========================================================================= */}
      <form onSubmit={handleSubmit} className="mz-user-grid" noValidate>
        {/* LEFT COLUMN: User Details & Automated Security Card */}
        <div className="mz-user-card mz-user-card--left">
          {/* Section 1: User Details */}
          <div className="mz-form-section">
            <h2 className="mz-section-title">User Details</h2>
            <p className="mz-section-subtitle">
              {isEdit
                ? 'Update basic information for this account.'
                : 'Enter name and contact information for the new user.'}
            </p>

            <div className="mz-form-row mz-form-row--two-col">
              <div className="mz-field-group">
                <label className="mz-field-label" htmlFor="firstName">
                  First Name <span className="mz-required-star">*</span>
                </label>
                <input
                  id="firstName"
                  type="text"
                  className={`mz-input ${errors.firstName ? 'mz-input--error' : ''}`}
                  placeholder="e.g. John"
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value)
                    if (errors.firstName) {
                      setErrors((prev) => ({ ...prev, firstName: '' }))
                    }
                  }}
                  disabled={loading}
                />
                {errors.firstName && (
                  <span className="mz-field-error">{errors.firstName}</span>
                )}
              </div>

              <div className="mz-field-group">
                <label className="mz-field-label" htmlFor="lastName">
                  Last Name <span className="mz-required-star">*</span>
                </label>
                <input
                  id="lastName"
                  type="text"
                  className={`mz-input ${errors.lastName ? 'mz-input--error' : ''}`}
                  placeholder="e.g. Doe"
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value)
                    if (errors.lastName) {
                      setErrors((prev) => ({ ...prev, lastName: '' }))
                    }
                  }}
                  disabled={loading}
                />
                {errors.lastName && (
                  <span className="mz-field-error">{errors.lastName}</span>
                )}
              </div>
            </div>

            <div className="mz-form-row mz-form-row--two-col">
              <div className="mz-field-group">
                <label className="mz-field-label" htmlFor="email">
                  Email Address <span className="mz-required-star">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  className={`mz-input ${errors.email ? 'mz-input--error' : ''}`}
                  placeholder="e.g. user@dariya.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: '' }))
                    }
                  }}
                  disabled={loading}
                />
                {errors.email ? (
                  <span className="mz-field-error">{errors.email}</span>
                ) : (
                  <span className="mz-field-helper">
                    Used for logging in and receiving password setup notifications.
                  </span>
                )}
              </div>

              <div className="mz-field-group">
                <label className="mz-field-label" htmlFor="mobileNumber">
                  Mobile Number
                </label>
                <input
                  id="mobileNumber"
                  type="tel"
                  className={`mz-input ${errors.mobileNumber ? 'mz-input--error' : ''}`}
                  placeholder="e.g. +91 98765 43210"
                  value={mobileNumber}
                  onChange={(e) => {
                    setMobileNumber(e.target.value)
                    if (errors.mobileNumber) {
                      setErrors((prev) => ({ ...prev, mobileNumber: '' }))
                    }
                  }}
                  disabled={loading}
                />
                {errors.mobileNumber ? (
                  <span className="mz-field-error">{errors.mobileNumber}</span>
                ) : (
                  <span className="mz-field-helper">
                    Optional contact number for this user.
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="mz-section-divider" />

          {/* Section 2: Automated Password Setup Banner */}
          {!isEdit ? (
            <div className="mz-form-section mz-auto-password-section">
              <div className="mz-password-setup-card">
                <div className="mz-setup-card-icon-wrap">
                  <Mail size={22} className="mz-setup-card-icon" />
                </div>
                <div className="mz-setup-card-content">
                  <h3 className="mz-setup-card-title">Automated Password Setup</h3>
                  <p className="mz-setup-card-desc">
                    Manual password creation is disabled for enhanced security. When you submit this form, a secure, single-use, 24-hour password setup link will be automatically dispatched to <strong>{email.trim() || 'the registered email address'}</strong>.
                  </p>
                  <div className="mz-setup-security-badges">
                    <span className="mz-security-pill">
                      <ShieldCheck size={13} />
                      <span>Single-Use Token</span>
                    </span>
                    <span className="mz-security-pill">
                      <span>Expires in 24 Hours</span>
                    </span>
                    <span className="mz-security-pill">
                      <span>Zero Plaintext Passwords</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mz-form-section mz-edit-security-section">
              <h2 className="mz-section-title">Password & Security</h2>
              <p className="mz-section-subtitle">
                Manage credential provisioning and access security for this account.
              </p>

              <div className="mz-edit-security-card">
                <div className="mz-edit-security-info">
                  <div className="mz-status-indicator-wrap">
                    <span className="mz-status-indicator-label">Current Status:</span>
                    <span className={`payload-status-badge payload-status-badge--${status.toLowerCase()}`}>
                      <span
                        style={{
                          width: '7px',
                          height: '7px',
                          borderRadius: '50%',
                          backgroundColor: status.toLowerCase() === 'active' ? '#10b981' : '#94a3b8',
                          display: 'inline-block',
                          marginRight: '6px',
                        }}
                      />
                      {status.toLowerCase() === 'active' ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="mz-security-helper-text">
                    Need to provide a password setup or reset link to this user? Click below to send an automated link directly to their registered email.
                  </p>
                </div>

                <button
                  type="button"
                  className="mz-btn-send-setup"
                  disabled={resendingEmail}
                  onClick={handleResendSetupEmail}
                >
                  {resendingEmail ? (
                    <>
                      <Loader2 size={15} className="mz-spinner" />
                      <span>Sending Link...</span>
                    </>
                  ) : (
                    <>
                      <Send size={15} />
                      <span>Send Password Setup / Reset Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Role Selection Card */}
        <div className="mz-user-card mz-user-card--right">
          <div className="mz-form-section">
            <h2 className="mz-section-title">Role & Permissions</h2>
            <p className="mz-section-subtitle">
              Select an access role to define portal capabilities.
            </p>

            <div className="mz-role-options-list" role="radiogroup">
              {ROLE_OPTIONS.map((opt) => {
                const isSelected = role === opt.value

                return (
                  <div
                    key={opt.value}
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={0}
                    className={`mz-role-card ${isSelected ? 'mz-role-card--selected' : ''}`}
                    onClick={() => setRole(opt.value)}
                    onKeyDown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault()
                        setRole(opt.value)
                      }
                    }}
                  >
                    <div className="mz-role-radio-col">
                      <div
                        className={`mz-custom-radio ${isSelected ? 'mz-custom-radio--checked' : ''}`}
                      >
                        {isSelected && <span className="mz-radio-inner-dot" />}
                      </div>
                    </div>

                    <div className="mz-role-info-col">
                      <div className="mz-role-card-title">{opt.title}</div>
                      <div className="mz-role-card-description">
                        {opt.description}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}

export default UserFormView


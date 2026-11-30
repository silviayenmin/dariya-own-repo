'use client'

import React, { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  User,
  Settings,
  SlidersHorizontal,
  Crown,
  Building2,
  ChevronRight,
  Camera,
  Upload,
  Trash2,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Link2,
  Clock,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Bell,
  Moon,
  Sun,
  Laptop,
} from 'lucide-react'
import { toast } from 'sonner'
import { useTheme } from '@payloadcms/ui'

export interface CustomAccountClientProps {
  initialUser?: any
}

type TabType = 'personal' | 'settings' | 'preferences'

export const CustomAccountClient: React.FC<CustomAccountClientProps> = ({ initialUser }) => {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Current active tab
  const [activeTab, setActiveTab] = useState<TabType>('personal')

  // User state
  const [user, setUser] = useState<any>(initialUser || null)

  // Form Field States
  const [firstName, setFirstName] = useState(initialUser?.firstName || '')
  const [lastName, setLastName] = useState(initialUser?.lastName || '')
  const [mobileNumber, setMobileNumber] = useState(initialUser?.mobileNumber || '')
  const [email, setEmail] = useState(initialUser?.email || '')
  const [designation, setDesignation] = useState(initialUser?.designation || 'Super Admin')
  const [department, setDepartment] = useState(initialUser?.department || 'Administration')
  const [aboutMe, setAboutMe] = useState(
    initialUser?.aboutMe ||
      'System administrator with experience in managing school operations and digital platforms.'
  )
  const [linkedinUrl, setLinkedinUrl] = useState(initialUser?.linkedinUrl || '')
  const [twitterUrl, setTwitterUrl] = useState(initialUser?.twitterUrl || '')

  // Avatar State
  const initialAvatarUrl =
    typeof initialUser?.profileImage === 'object' && initialUser?.profileImage?.url
      ? initialUser.profileImage.url
      : typeof initialUser?.profileImage === 'string'
      ? initialUser.profileImage
      : null

  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialAvatarUrl)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)

  // UI & Loading States
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Password Change States (Account Settings Tab)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPass, setShowCurrentPass] = useState(false)
  const [showNewPass, setShowNewPass] = useState(false)
  const [showConfirmPass, setShowConfirmPass] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  // Preferences States (Preferences Tab)
  let payloadThemeContext: any = null
  try {
    payloadThemeContext = useTheme()
  } catch {}

  const payloadTheme = payloadThemeContext?.theme
  const payloadSetTheme = payloadThemeContext?.setTheme
  const autoMode = payloadThemeContext?.autoMode

  const [activeTheme, setActiveTheme] = useState<'light' | 'dark' | 'system'>(() => {
    if (typeof window !== 'undefined') {
      const cookies = document.cookie || ''
      const match = cookies.match(/(?:^|;\s*)payload-theme=(light|dark)/)
      if (match && match[1]) {
        return match[1] as 'light' | 'dark'
      }
      const local = localStorage.getItem('payload-theme')
      if (local === 'light' || local === 'dark') {
        return local
      }
      const docTheme = document.documentElement.getAttribute('data-theme')
      if (docTheme === 'light' || docTheme === 'dark') {
        return docTheme
      }
      return 'system'
    }
    return 'light'
  })
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [loginAlerts, setLoginAlerts] = useState(true)

  // Sync theme with Payload context, cookie, and localStorage
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const cookies = document.cookie || ''
      const match = cookies.match(/(?:^|;\s*)payload-theme=(light|dark)/)
      const cookieTheme = match ? (match[1] as 'light' | 'dark') : null
      const localTheme = localStorage.getItem('payload-theme') as 'light' | 'dark' | null
      const docTheme = document.documentElement.getAttribute('data-theme') as 'light' | 'dark' | null

      if (cookieTheme === 'light' || cookieTheme === 'dark') {
        setActiveTheme(cookieTheme)
        if (docTheme !== cookieTheme) {
          document.documentElement.setAttribute('data-theme', cookieTheme)
        }
      } else if (localTheme === 'light' || localTheme === 'dark') {
        setActiveTheme(localTheme)
        if (docTheme !== localTheme) {
          document.documentElement.setAttribute('data-theme', localTheme)
        }
      } else if (autoMode || (!cookieTheme && !localTheme)) {
        setActiveTheme('system')
      } else if (payloadTheme) {
        setActiveTheme(payloadTheme === 'dark' ? 'dark' : 'light')
      } else if (docTheme) {
        setActiveTheme(docTheme === 'dark' ? 'dark' : 'light')
      }
    }
  }, [payloadTheme, autoMode])

  const handleThemeChange = (mode: 'light' | 'dark' | 'system') => {
    setActiveTheme(mode)

    if (mode === 'system') {
      document.cookie = 'payload-theme=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT'
      try {
        localStorage.removeItem('payload-theme')
      } catch {}

      if (typeof payloadSetTheme === 'function') {
        try {
          payloadSetTheme('auto' as any)
        } catch {}
      }
      const isSystemDark =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
      const resolved = isSystemDark ? 'dark' : 'light'
      document.documentElement.setAttribute('data-theme', resolved)
      toast.success(`Switched to System Default appearance (${resolved === 'dark' ? 'Dark' : 'Light'}).`)
    } else {
      document.cookie = `payload-theme=${mode}; path=/; max-age=31536000; SameSite=Lax`
      try {
        localStorage.setItem('payload-theme', mode)
      } catch {}

      if (typeof payloadSetTheme === 'function') {
        try {
          payloadSetTheme(mode)
        } catch {}
      }
      document.documentElement.setAttribute('data-theme', mode)
      toast.success(`Switched to ${mode === 'dark' ? 'Dark' : 'Light'} Mode.`)
    }
  }

  // Sync if initialUser changes
  useEffect(() => {
    if (initialUser) {
      setUser(initialUser)
      setFirstName(initialUser.firstName || '')
      setLastName(initialUser.lastName || '')
      setMobileNumber(initialUser.mobileNumber || '')
      setEmail(initialUser.email || '')
      if (initialUser.designation) setDesignation(initialUser.designation)
      if (initialUser.department) setDepartment(initialUser.department)
      if (initialUser.aboutMe) setAboutMe(initialUser.aboutMe)
      if (initialUser.linkedinUrl) setLinkedinUrl(initialUser.linkedinUrl)
      if (initialUser.twitterUrl) setTwitterUrl(initialUser.twitterUrl)

      const url =
        typeof initialUser.profileImage === 'object' && initialUser.profileImage?.url
          ? initialUser.profileImage.url
          : typeof initialUser.profileImage === 'string'
          ? initialUser.profileImage
          : null
      setAvatarUrl(url)
    }
  }, [initialUser])

  // Computed Values
  const fullName = `${firstName}${lastName ? ` ${lastName}` : ''}`.trim() || 'Administrator'
  const initials = `${(firstName[0] || 'A').toUpperCase()}${(lastName[0] || 'J').toUpperCase()}`
  const userRole = user?.role || 'admin'
  const isSuperAdmin = userRole === 'admin'
  const roleLabel =
    userRole === 'admin'
      ? 'Super Admin'
      : userRole === 'publisher' || userRole === 'editor'
      ? 'Publisher'
      : userRole === 'author'
      ? 'Content Author'
      : userRole === 'admissions'
      ? 'Admission Officer'
      : 'Staff'

  const userStatus = (user?.status || 'active').toLowerCase()
  const isActive = userStatus === 'active'

  const createdAtFormatted = user?.createdAt
    ? new Date(user.createdAt).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
    : 'Oct 20, 2026, 12:45 PM'

  const updatedAtFormatted = user?.updatedAt
    ? new Date(user.updatedAt).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
    : 'Oct 22, 2026, 04:12 PM'

  // Validation
  const validateForm = (): boolean => {
    const errs: Record<string, string> = {}
    if (!firstName.trim()) errs.firstName = 'First name is required.'
    if (!lastName.trim()) errs.lastName = 'Last name is required.'
    if (!mobileNumber.trim()) errs.mobileNumber = 'Mobile number is required.'
    if (!designation.trim()) errs.designation = 'Designation is required.'

    if (mobileNumber.trim() && !/^[+0-9\s\-()]{7,20}$/.test(mobileNumber.trim())) {
      errs.mobileNumber = 'Please enter a valid mobile number.'
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  // Handle Save Personal Info
  const handleSaveChanges = async () => {
    if (!validateForm()) return
    setSaving(true)

    try {
      const res = await fetch('/api/admin/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          mobileNumber: mobileNumber.trim(),
          designation: designation.trim(),
          department: department.trim(),
          aboutMe: aboutMe.trim(),
          linkedinUrl: linkedinUrl.trim(),
          twitterUrl: twitterUrl.trim(),
        }),
      })

      const data = await res.json().catch(() => ({}))

      if (res.ok && data.success) {
        toast.success('Account profile updated successfully!')
        if (data.user) {
          setUser(data.user)
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('mz-user-updated', { detail: data.user }))
          }
        }
        router.refresh()
      } else {
        toast.error(data.error || 'Failed to update personal information.')
      }
    } catch (err: any) {
      toast.error(err?.message || 'A network error occurred while updating profile.')
    } finally {
      setSaving(false)
    }
  }

  // Handle Form Reset
  const handleReset = () => {
    if (initialUser) {
      setFirstName(initialUser.firstName || '')
      setLastName(initialUser.lastName || '')
      setMobileNumber(initialUser.mobileNumber || '')
      setDesignation(initialUser.designation || 'Super Admin')
      setDepartment(initialUser.department || 'Administration')
      setAboutMe(
        initialUser.aboutMe ||
          'System administrator with experience in managing school operations and digital platforms.'
      )
      setLinkedinUrl(initialUser.linkedinUrl || '')
      setTwitterUrl(initialUser.twitterUrl || '')
      setErrors({})
      toast.info('Form fields have been reset to current saved values.')
    }
  }

  // Handle Profile Photo Upload
  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size exceeds 2MB limit. Please select a smaller photo.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
    if (!validTypes.includes(file.type)) {
      toast.error('Invalid image type. Please select a JPG or PNG file.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    setUploadingAvatar(true)

    // Optimistic preview
    const previewUrl = URL.createObjectURL(file)
    setAvatarUrl(previewUrl)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/admin/account/avatar', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json().catch(() => ({}))

      if (res.ok && data.success) {
        toast.success('Profile photo uploaded successfully!')
        if (data.avatarUrl) {
          setAvatarUrl(data.avatarUrl)
          if (typeof window !== 'undefined') {
            window.dispatchEvent(
              new CustomEvent('mz-user-updated', {
                detail: { profileImage: { url: data.avatarUrl } },
              })
            )
          }
        }
        router.refresh()
      } else {
        toast.error(data.error || 'Failed to upload profile photo.')
        // revert preview if failed
        setAvatarUrl(initialAvatarUrl)
      }
    } catch (err: any) {
      toast.error(err?.message || 'A network error occurred during upload.')
      setAvatarUrl(initialAvatarUrl)
    } finally {
      setUploadingAvatar(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  // Handle Remove Photo
  const handleRemovePhoto = async () => {
    if (!avatarUrl) return
    setUploadingAvatar(true)

    try {
      const res = await fetch('/api/admin/account/avatar', {
        method: 'DELETE',
      })

      const data = await res.json().catch(() => ({}))

      if (res.ok && data.success) {
        toast.success('Profile photo removed.')
        setAvatarUrl(null)
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('mz-user-updated', {
              detail: { profileImage: null },
            })
          )
        }
        router.refresh()
      } else {
        toast.error(data.error || 'Failed to remove photo.')
      }
    } catch (err: any) {
      toast.error(err?.message || 'Error removing photo.')
    } finally {
      setUploadingAvatar(false)
    }
  }

  // Handle Password Change
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentPassword) {
      toast.error('Current password is required.')
      return
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters long.')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match.')
      return
    }

    setSavingPassword(true)
    try {
      const res = await fetch('/api/admin/account/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      })

      const data = await res.json().catch(() => ({}))
      if (res.ok && data.success) {
        toast.success('Password updated successfully!')
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
      } else {
        toast.error(data.error || 'Failed to update password.')
      }
    } catch (err: any) {
      toast.error(err?.message || 'A network error occurred.')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="mz-account-page">
      {/* Hidden File Input for Avatar Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        style={{ display: 'none' }}
        onChange={handlePhotoSelect}
      />

      {/* =========================================================================
          HERO PROFILE BANNER CARD (Exact match to reference image)
         ========================================================================= */}
      <div className="mz-account-hero-card">
        <div className="mz-account-hero-left">
          {/* Avatar with Camera Badge */}
          <div
            className="mz-account-avatar-wrap"
            onClick={() => fileInputRef.current?.click()}
            title="Click to change profile photo"
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={fullName}
                className="mz-account-avatar-img"
              />
            ) : (
              <div className="mz-account-avatar-initials">{initials}</div>
            )}
            <button
              type="button"
              className="mz-account-avatar-badge"
              aria-label="Change Profile Photo"
            >
              {uploadingAvatar ? (
                <Loader2 size={13} className="mz-spinner" />
              ) : (
                <Camera size={13} />
              )}
            </button>
          </div>

          {/* User Details in Hero */}
          <div className="mz-account-hero-details">
            <div className="mz-account-hero-name-row">
              <h1 className="mz-account-user-name">{fullName}</h1>
              <span
                className={`mz-account-status-pill ${
                  isActive ? 'is-active' : 'is-inactive'
                }`}
              >
                <span className="mz-status-dot" />
                <span>{isActive ? 'Active' : 'Inactive'}</span>
              </span>
            </div>

            <div className="mz-account-hero-role-row">
              <span className="mz-account-role-text">{roleLabel}</span>
              <Crown size={14} className="mz-crown-blue" />
            </div>

            <div className="mz-account-hero-school-row">
              <Building2 size={14} className="mz-school-icon" />
              <span>Dariya Platform</span>
            </div>
          </div>
        </div>

        {/* Right Side Role Card Widget */}
        <div className="mz-account-hero-right">
          <div className="mz-account-role-card-widget">
            <div className="mz-role-crown-badge">
              <Crown size={16} />
            </div>
            <div className="mz-role-widget-text">
              <span className="mz-role-widget-label">Role</span>
              <span className="mz-role-widget-val">{roleLabel}</span>
            </div>
            <ChevronRight size={16} className="mz-role-widget-arrow" />
          </div>
        </div>
      </div>

      {/* =========================================================================
          TAB NAVIGATION BAR
         ========================================================================= */}
      <div className="mz-account-tabs-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'personal'}
          className={`mz-account-tab-btn ${
            activeTab === 'personal' ? 'is-active' : ''
          }`}
          onClick={() => setActiveTab('personal')}
        >
          <User size={16} />
          <span>Personal Information</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'settings'}
          className={`mz-account-tab-btn ${
            activeTab === 'settings' ? 'is-active' : ''
          }`}
          onClick={() => setActiveTab('settings')}
        >
          <Settings size={16} />
          <span>Account Settings</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'preferences'}
          className={`mz-account-tab-btn ${
            activeTab === 'preferences' ? 'is-active' : ''
          }`}
          onClick={() => setActiveTab('preferences')}
        >
          <SlidersHorizontal size={16} />
          <span>Preferences</span>
        </button>
      </div>

      {/* =========================================================================
          MAIN TWO-COLUMN CONTENT
         ========================================================================= */}
      <div className="mz-account-layout-grid">
        {/* =====================================================================
            LEFT COLUMN (Tab Content Area)
           ===================================================================== */}
        <div className="mz-account-main-col">
          {/* -------------------------------------------------------------------
              TAB 1: PERSONAL INFORMATION
             ------------------------------------------------------------------- */}
          {activeTab === 'personal' && (
            <div className="mz-account-card mz-personal-card">
              {/* Card Header */}
              <div className="mz-account-card-header">
                <div className="mz-account-card-icon-wrap">
                  <User size={18} />
                </div>
                <div>
                  <h2 className="mz-account-card-title">Personal Information</h2>
                  <p className="mz-account-card-subtitle">
                    Update your basic details and contact information.
                  </p>
                </div>
              </div>

              {/* Form & Profile Photo Split Row */}
              <div className="mz-personal-split-row">
                {/* Form Fields Column */}
                <div className="mz-personal-form-col">
                  {/* Row 1: First Name | Last Name */}
                  <div className="mz-form-grid-2">
                    <div className="mz-form-field">
                      <label className="mz-label" htmlFor="acc-first-name">
                        First Name <span className="mz-star">*</span>
                      </label>
                      <input
                        id="acc-first-name"
                        type="text"
                        className={`mz-input ${errors.firstName ? 'is-error' : ''}`}
                        value={firstName}
                        onChange={(e) => {
                          setFirstName(e.target.value)
                          if (errors.firstName) setErrors((prev) => ({ ...prev, firstName: '' }))
                        }}
                        placeholder="First Name"
                      />
                      {errors.firstName && (
                        <span className="mz-error-text">{errors.firstName}</span>
                      )}
                    </div>

                    <div className="mz-form-field">
                      <label className="mz-label" htmlFor="acc-last-name">
                        Last Name <span className="mz-star">*</span>
                      </label>
                      <input
                        id="acc-last-name"
                        type="text"
                        className={`mz-input ${errors.lastName ? 'is-error' : ''}`}
                        value={lastName}
                        onChange={(e) => {
                          setLastName(e.target.value)
                          if (errors.lastName) setErrors((prev) => ({ ...prev, lastName: '' }))
                        }}
                        placeholder="Last Name"
                      />
                      {errors.lastName && (
                        <span className="mz-error-text">{errors.lastName}</span>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Mobile Number */}
                  <div className="mz-form-field">
                    <label className="mz-label" htmlFor="acc-mobile">
                      Mobile Number <span className="mz-star">*</span>
                    </label>
                    <input
                      id="acc-mobile"
                      type="tel"
                      className={`mz-input ${errors.mobileNumber ? 'is-error' : ''}`}
                      value={mobileNumber}
                      onChange={(e) => {
                        setMobileNumber(e.target.value)
                        if (errors.mobileNumber) setErrors((prev) => ({ ...prev, mobileNumber: '' }))
                      }}
                      placeholder="8973898707"
                    />
                    {errors.mobileNumber ? (
                      <span className="mz-error-text">{errors.mobileNumber}</span>
                    ) : (
                      <span className="mz-helper-text">
                        Primary contact or mobile number for this user.
                      </span>
                    )}
                  </div>

                  {/* Row 3: Email (Read-only or editable) */}
                  <div className="mz-form-field">
                    <label className="mz-label" htmlFor="acc-email">
                      Email <span className="mz-star">*</span>
                    </label>
                    <input
                      id="acc-email"
                      type="email"
                      className="mz-input mz-input-readonly"
                      value={email}
                      readOnly
                      placeholder="admin@dariya.com"
                    />
                  </div>

                  {/* Row 4: Designation / Title | Department */}
                  <div className="mz-form-grid-2">
                    <div className="mz-form-field">
                      <label className="mz-label" htmlFor="acc-designation">
                        Designation / Title <span className="mz-star">*</span>
                      </label>
                      <input
                        id="acc-designation"
                        type="text"
                        className={`mz-input ${errors.designation ? 'is-error' : ''}`}
                        value={designation}
                        onChange={(e) => {
                          setDesignation(e.target.value)
                          if (errors.designation)
                            setErrors((prev) => ({ ...prev, designation: '' }))
                        }}
                        placeholder="e.g. Super Admin"
                      />
                      {errors.designation && (
                        <span className="mz-error-text">{errors.designation}</span>
                      )}
                    </div>

                    <div className="mz-form-field">
                      <label className="mz-label" htmlFor="acc-department">
                        Department / Organization Unit
                      </label>
                      <div className="mz-select-wrap">
                        <select
                          id="acc-department"
                          className="mz-input mz-select"
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                        >
                          <option value="Administration">Administration</option>
                          <option value="Academic & Curriculum">Academic & Curriculum</option>
                          <option value="IT & Digital Systems">IT & Digital Systems</option>
                          <option value="Admissions & Relations">Admissions & Relations</option>
                          <option value="School Leadership & Management">
                            School Leadership & Management
                          </option>
                          <option value="Operations & Facilities">Operations & Facilities</option>
                          <option value="Student Welfare & Sports">
                            Student Welfare & Sports
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Row 5: About Me */}
                  <div className="mz-form-field">
                    <label className="mz-label" htmlFor="acc-about">
                      About Me
                    </label>
                    <div className="mz-textarea-wrap">
                      <textarea
                        id="acc-about"
                        className="mz-textarea"
                        rows={4}
                        maxLength={500}
                        value={aboutMe}
                        onChange={(e) => setAboutMe(e.target.value)}
                        placeholder="System administrator with experience in managing school operations and digital platforms."
                      />
                      <span className="mz-char-counter">{aboutMe.length}/500</span>
                    </div>
                  </div>
                </div>

                {/* Profile Photo Card Column (Right Side of Personal Info) */}
                <div className="mz-personal-photo-col">
                  <div className="mz-profile-photo-card">
                    <div className="mz-photo-avatar-wrap">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={fullName}
                          className="mz-photo-avatar-img"
                        />
                      ) : (
                        <div className="mz-photo-avatar-initials">{initials}</div>
                      )}
                      <button
                        type="button"
                        className="mz-photo-camera-badge"
                        onClick={() => fileInputRef.current?.click()}
                        title="Upload new photo"
                      >
                        {uploadingAvatar ? (
                          <Loader2 size={14} className="mz-spinner" />
                        ) : (
                          <Camera size={14} />
                        )}
                      </button>
                    </div>

                    <h3 className="mz-photo-card-title">Profile Photo</h3>
                    <p className="mz-photo-card-subtitle">JPG, PNG (Max 2MB)</p>

                    <button
                      type="button"
                      className="mz-btn-change-photo"
                      disabled={uploadingAvatar}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {uploadingAvatar ? (
                        <>
                          <Loader2 size={15} className="mz-spinner" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Upload size={15} />
                          <span>Change Photo</span>
                        </>
                      )}
                    </button>

                    {avatarUrl && (
                      <button
                        type="button"
                        className="mz-btn-remove-photo"
                        disabled={uploadingAvatar}
                        onClick={handleRemovePhoto}
                      >
                        <Trash2 size={13} />
                        <span>Remove Photo</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons: Save Changes & Reset */}
              <div className="mz-form-actions-bar">
                <button
                  type="button"
                  className="mz-btn-save-changes"
                  disabled={saving || uploadingAvatar}
                  onClick={handleSaveChanges}
                >
                  {saving ? (
                    <>
                      <Loader2 size={16} className="mz-spinner" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="mz-btn-reset-form"
                  disabled={saving}
                  onClick={handleReset}
                >
                  <RotateCcw size={15} />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          )}

          {/* -------------------------------------------------------------------
              TAB 2: ACCOUNT SETTINGS
             ------------------------------------------------------------------- */}
          {activeTab === 'settings' && (
            <div className="mz-account-card mz-settings-card">
              <div className="mz-account-card-header">
                <div className="mz-account-card-icon-wrap mz-account-card-icon-wrap--purple">
                  <Lock size={18} />
                </div>
                <div>
                  <h2 className="mz-account-card-title">Security & Password</h2>
                  <p className="mz-account-card-subtitle">
                    Manage your login credentials, active sessions, and security keys.
                  </p>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="mz-password-form">
                <div className="mz-form-field">
                  <label className="mz-label" htmlFor="current-pass">
                    Current Password <span className="mz-star">*</span>
                  </label>
                  <div className="mz-password-input-wrap">
                    <input
                      id="current-pass"
                      type={showCurrentPass ? 'text' : 'password'}
                      className="mz-input mz-password-input"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      className="mz-pass-toggle-btn"
                      onClick={() => setShowCurrentPass(!showCurrentPass)}
                    >
                      {showCurrentPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="mz-form-grid-2">
                  <div className="mz-form-field">
                    <label className="mz-label" htmlFor="new-pass">
                      New Password <span className="mz-star">*</span>
                    </label>
                    <div className="mz-password-input-wrap">
                      <input
                        id="new-pass"
                        type={showNewPass ? 'text' : 'password'}
                        className="mz-input mz-password-input"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 8 characters"
                      />
                      <button
                        type="button"
                        className="mz-pass-toggle-btn"
                        onClick={() => setShowNewPass(!showNewPass)}
                      >
                        {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="mz-form-field">
                    <label className="mz-label" htmlFor="confirm-pass">
                      Confirm New Password <span className="mz-star">*</span>
                    </label>
                    <div className="mz-password-input-wrap">
                      <input
                        id="confirm-pass"
                        type={showConfirmPass ? 'text' : 'password'}
                        className="mz-input mz-password-input"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter new password"
                      />
                      <button
                        type="button"
                        className="mz-pass-toggle-btn"
                        onClick={() => setShowConfirmPass(!showConfirmPass)}
                      >
                        {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mz-form-actions-bar" style={{ marginTop: '24px' }}>
                  <button
                    type="submit"
                    className="mz-btn-save-changes"
                    disabled={savingPassword}
                  >
                    {savingPassword ? (
                      <>
                        <Loader2 size={16} className="mz-spinner" />
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      <>
                        <Lock size={16} />
                        <span>Update Password</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              <div className="mz-section-divider" style={{ margin: '32px 0 24px' }} />

              {/* Active Session & Security Overview */}
              <div className="mz-security-info-grid">
                <div className="mz-security-pill-card">
                  <ShieldCheck size={20} className="mz-security-icon-blue" />
                  <div>
                    <h4 className="mz-security-pill-title">24-Hour Auth Tokens</h4>
                    <p className="mz-security-pill-desc">
                      Signed JWT sessions automatically expire after 24 hours of inactivity.
                    </p>
                  </div>
                </div>

                <div className="mz-security-pill-card">
                  <CheckCircle2 size={20} className="mz-security-icon-green" />
                  <div>
                    <h4 className="mz-security-pill-title">Brute-Force Lockout</h4>
                    <p className="mz-security-pill-desc">
                      Accounts are automatically safeguarded against unauthorized dictionary attacks.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* -------------------------------------------------------------------
              TAB 3: PREFERENCES
             ------------------------------------------------------------------- */}
          {activeTab === 'preferences' && (
            <div className="mz-account-card mz-preferences-card">
              <div className="mz-account-card-header">
                <div className="mz-account-card-icon-wrap mz-account-card-icon-wrap--amber">
                  <SlidersHorizontal size={18} />
                </div>
                <div>
                  <h2 className="mz-account-card-title">Portal Preferences</h2>
                  <p className="mz-account-card-subtitle">
                    Tailor your portal appearance, notifications, and language.
                  </p>
                </div>
              </div>

              {/* Appearance / Theme */}
              <div className="mz-pref-section">
                <h3 className="mz-pref-title">Interface Appearance</h3>
                <div className="mz-theme-selector">
                  <button
                    type="button"
                    className={`mz-theme-btn ${activeTheme === 'light' ? 'is-active' : ''}`}
                    onClick={() => handleThemeChange('light')}
                  >
                    <Sun size={18} />
                    <span>Light Mode</span>
                  </button>
                  <button
                    type="button"
                    className={`mz-theme-btn ${activeTheme === 'dark' ? 'is-active' : ''}`}
                    onClick={() => handleThemeChange('dark')}
                  >
                    <Moon size={18} />
                    <span>Dark Mode</span>
                  </button>
                  <button
                    type="button"
                    className={`mz-theme-btn ${activeTheme === 'system' ? 'is-active' : ''}`}
                    onClick={() => handleThemeChange('system')}
                  >
                    <Laptop size={18} />
                    <span>System Default</span>
                  </button>
                </div>
              </div>

              <div className="mz-section-divider" style={{ margin: '24px 0' }} />

              {/* Notifications */}
              <div className="mz-pref-section">
                <h3 className="mz-pref-title">Email Notifications</h3>
                <div className="mz-toggle-row">
                  <div>
                    <div className="mz-toggle-label">System Security Alerts</div>
                    <div className="mz-toggle-desc">
                      Receive notifications when password resets or new logins occur.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    className="mz-switch"
                    checked={emailAlerts}
                    onChange={(e) => setEmailAlerts(e.target.checked)}
                  />
                </div>

                <div className="mz-toggle-row" style={{ marginTop: '16px' }}>
                  <div>
                    <div className="mz-toggle-label">Content Publishing Alerts</div>
                    <div className="mz-toggle-desc">
                      Receive notifications when pages or news posts are submitted or updated.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    className="mz-switch"
                    checked={loginAlerts}
                    onChange={(e) => setLoginAlerts(e.target.checked)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* =====================================================================
            RIGHT COLUMN (Sidebar Information Cards)
           ===================================================================== */}
        <div className="mz-account-sidebar-col">
          {/* Card 1: Account Information */}
          <div className="mz-account-sidebar-card">
            <div className="mz-sidebar-card-header">
              <User size={16} className="mz-sidebar-icon" />
              <h3 className="mz-sidebar-card-title">Account Information</h3>
            </div>

            <div className="mz-sidebar-card-body">
              {/* Role */}
              <div className="mz-sidebar-field-group">
                <label className="mz-sidebar-label">Role</label>
                <div className="mz-role-box">
                  <div className="mz-role-box-left">
                    <Crown size={15} className="mz-crown-blue" />
                    <span className="mz-role-box-text">{roleLabel}</span>
                  </div>
                  {isSuperAdmin && (
                    <span className="mz-role-box-badge">Admin</span>
                  )}
                </div>
                <p className="mz-sidebar-helper">
                  Determines permissions and access levels across the CMS.
                </p>
              </div>

              {/* Account Status */}
              <div className="mz-sidebar-field-group">
                <label className="mz-sidebar-label">Account Status</label>
                <div>
                  <span
                    className={`mz-sidebar-status-badge ${
                      isActive ? 'is-active' : 'is-inactive'
                    }`}
                  >
                    <CheckCircle2 size={14} />
                    <span>{isActive ? 'Active' : 'Inactive'}</span>
                  </span>
                </div>
                <p className="mz-sidebar-helper">
                  Active users can log in and manage content. Inactive users are suspended.
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: Contact & Social Links */}
          <div className="mz-account-sidebar-card">
            <div className="mz-sidebar-card-header">
              <Link2 size={16} className="mz-sidebar-icon" />
              <h3 className="mz-sidebar-card-title">Contact & Social Links</h3>
            </div>

            <div className="mz-sidebar-card-body">
              <div className="mz-sidebar-field-group">
                <label className="mz-sidebar-label" htmlFor="acc-linkedin">
                  LinkedIn Profile URL
                </label>
                <input
                  id="acc-linkedin"
                  type="url"
                  className="mz-input mz-input-sidebar"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>

              <div className="mz-sidebar-field-group">
                <label className="mz-sidebar-label" htmlFor="acc-twitter">
                  Twitter / X Profile URL
                </label>
                <input
                  id="acc-twitter"
                  type="url"
                  className="mz-input mz-input-sidebar"
                  value={twitterUrl}
                  onChange={(e) => setTwitterUrl(e.target.value)}
                  placeholder="https://x.com/..."
                />
              </div>
            </div>
          </div>

          {/* Card 3: Record Details */}
          <div className="mz-account-sidebar-card">
            <div className="mz-sidebar-card-header">
              <Clock size={16} className="mz-sidebar-icon" />
              <h3 className="mz-sidebar-card-title">Record Details</h3>
            </div>

            <div className="mz-sidebar-card-body">
              <div className="mz-record-details-grid">
                {/* Created By */}
                <div className="mz-record-col">
                  <span className="mz-record-label">Created By</span>
                  <div className="mz-record-user-row">
                    <div className="mz-record-avatar">
                      {avatarUrl ? (
                        <img src={avatarUrl} alt={fullName} className="mz-record-avatar-img" />
                      ) : (
                        initials
                      )}
                    </div>
                    <div>
                      <div className="mz-record-user-name">{fullName}</div>
                      <div className="mz-record-date">{createdAtFormatted}</div>
                    </div>
                  </div>
                </div>

                {/* Last Updated */}
                <div className="mz-record-col">
                  <span className="mz-record-label">Last Updated</span>
                  <div className="mz-record-user-row">
                    <div className="mz-record-avatar">
                      {avatarUrl ? (
                        <img src={avatarUrl} alt={fullName} className="mz-record-avatar-img" />
                      ) : (
                        initials
                      )}
                    </div>
                    <div>
                      <div className="mz-record-user-name">{fullName}</div>
                      <div className="mz-record-date">{updatedAtFormatted}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CustomAccountClient

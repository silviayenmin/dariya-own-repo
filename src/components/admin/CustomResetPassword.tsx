'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
} from 'lucide-react'
import { useAdminBranding, DEFAULT_ADMIN_BRANDING } from '@/utils/useAdminBranding'

interface CustomResetPasswordProps {
  token?: string
}

export const CustomResetPassword: React.FC<CustomResetPasswordProps> = ({ token: propToken }) => {
  const { adminLogoUrl, adminLogoDarkUrl, siteName } = useAdminBranding()
  const showcaseLogoSrc = adminLogoDarkUrl || '/images/darya-logo-white.png'
  const cardLogoSrc =
    adminLogoUrl && adminLogoUrl !== DEFAULT_ADMIN_BRANDING.adminLogoUrl
      ? adminLogoUrl
      : '/images/darya-logo.png'

  const [token, setToken] = useState(propToken || '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [confirmError, setConfirmError] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)

  useEffect(() => {
    if (!token && typeof window !== 'undefined') {
      const parts = window.location.pathname.split('/')
      const extractedToken = parts[parts.length - 1]
      if (extractedToken && extractedToken !== 'reset') {
        setToken(extractedToken)
      }
    }
  }, [token])

  const validate = () => {
    setPasswordError(null)
    setConfirmError(null)
    setErrorMessage(null)
    let valid = true

    if (!password) {
      setPasswordError('Please enter a new password.')
      valid = false
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters.')
      valid = false
    }

    if (!confirmPassword) {
      setConfirmError('Please confirm your new password.')
      valid = false
    } else if (password !== confirmPassword) {
      setConfirmError('Passwords do not match.')
      valid = false
    }

    return valid
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    if (!token) {
      setErrorMessage('Missing password reset token. Please request a new link.')
      return
    }

    setLoading(true)
    setErrorMessage(null)

    try {
      const res = await fetch(`/api/users/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          password,
        }),
      })

      const data = await res.json()

      if (res.ok) {
        setIsSuccess(true)
      } else {
        setErrorMessage(data?.errors?.[0]?.message || 'Failed to reset password. The link may have expired.')
      }
    } catch {
      setErrorMessage('A network error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dariya-auth-wrapper">
      {/* LEFT SECTION */}
      <aside className="dariya-auth-showcase">
        <div className="dariya-showcase-ambient-1" />
        <div className="dariya-showcase-ambient-2" />

        <div className="dariya-showcase-content">
          <div className="dariya-showcase-brand">
            <img
              src={showcaseLogoSrc}
              alt={siteName}
              style={{
                height: '32px',
                width: 'auto',
                maxWidth: '180px',
                display: 'block',
                marginBottom: '20px',
                objectFit: 'contain',
              }}
            />
            <div className="dariya-badge">
              <span className="dariya-badge-dot" />
              <span>Credential Security</span>
            </div>
            <h1 className="dariya-showcase-title">
              Create a Strong, Secure Password.
            </h1>
            <p className="dariya-showcase-desc">
              Your new password will be encrypted with bcrypt and applied immediately across all administration sessions.
            </p>
          </div>

          <div className="dariya-features-list">
            <div className="dariya-feature-card">
              <div className="dariya-feature-icon">
                <ShieldCheck size={20} color="#2DD4BF" />
              </div>
              <div className="dariya-feature-body">
                <h3>High-Entropy Encryption</h3>
                <p>Salts and rounds configured to protect administrative access credentials.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="dariya-showcase-footer">
          <div className="dariya-ssl-tag">
            <ShieldCheck size={14} />
            <span>256-Bit SSL Encrypted Session</span>
          </div>
          <span className="dariya-copyright">
            &copy; {new Date().getFullYear()} {siteName}. All rights reserved.
          </span>
        </div>
      </aside>

      {/* RIGHT SECTION */}
      <main className="dariya-auth-form-pane">
        <div className="dariya-login-box">
          <div className="dariya-mobile-logo">
            <img src={cardLogoSrc} alt={siteName} style={{ height: '36px', width: 'auto' }} />
          </div>

          {!isSuccess ? (
            <>
              <div className="dariya-login-header">
                <h2>Set New Password</h2>
                <p>Enter and confirm your new administrator password</p>
              </div>

              {errorMessage && (
                <div className="dariya-alert-error" role="alert">
                  <AlertCircle size={18} className="dariya-alert-icon" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="dariya-form">
                <div className="dariya-form-group">
                  <label htmlFor="dariya-new-password">New Password</label>
                  <div className={`dariya-input-box ${passwordError ? 'has-error' : ''}`}>
                    <Lock size={18} className="dariya-input-icon" />
                    <input
                      id="dariya-new-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        if (passwordError) setPasswordError(null)
                      }}
                      placeholder="Minimum 6 characters"
                      autoComplete="new-password"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      className="dariya-eye-btn"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {passwordError && <span className="dariya-field-error">{passwordError}</span>}
                </div>

                <div className="dariya-form-group">
                  <label htmlFor="dariya-confirm-password">Confirm New Password</label>
                  <div className={`dariya-input-box ${confirmError ? 'has-error' : ''}`}>
                    <Lock size={18} className="dariya-input-icon" />
                    <input
                      id="dariya-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value)
                        if (confirmError) setConfirmError(null)
                      }}
                      placeholder="Re-type your new password"
                      autoComplete="new-password"
                      disabled={loading}
                    />
                  </div>
                  {confirmError && <span className="dariya-field-error">{confirmError}</span>}
                </div>

                <button type="submit" disabled={loading} className="dariya-submit-btn">
                  {loading ? (
                    <div className="dariya-spinner" />
                  ) : (
                    <>
                      <span>Update Password</span>
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: '#E8F3F1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 20px',
                }}
              >
                <CheckCircle2 size={32} color="#124B41" />
              </div>
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', marginBottom: '8px' }}>
                Password Updated
              </h2>
              <p style={{ color: '#64748B', fontSize: '14.5px', lineHeight: '1.6', marginBottom: '28px' }}>
                Your administrator password has been updated successfully.
              </p>
              <Link
                href="/admin/login"
                className="dariya-submit-btn"
                style={{ textDecoration: 'none' }}
              >
                Sign In with New Password
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

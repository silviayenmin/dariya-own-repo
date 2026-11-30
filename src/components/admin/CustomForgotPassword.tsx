'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Mail,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
  Zap,
  Sliders,
} from 'lucide-react'
import { useAdminBranding, DEFAULT_ADMIN_BRANDING } from '@/utils/useAdminBranding'

export const CustomForgotPassword: React.FC = () => {
  const { adminLogoUrl, adminLogoDarkUrl, siteName } = useAdminBranding()
  const showcaseLogoSrc = adminLogoDarkUrl || '/images/darya-logo-white.png'
  const cardLogoSrc =
    adminLogoUrl && adminLogoUrl !== DEFAULT_ADMIN_BRANDING.adminLogoUrl
      ? adminLogoUrl
      : '/images/darya-logo.png'

  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [isSubmitted, setIsSubmitted] = useState(false)

  // Lock document scroll so page is strictly 100vh with no scrollbar
  useEffect(() => {
    if (typeof window === 'undefined') return
    const prevHtmlOverflow = document.documentElement.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    const prevHtmlHeight = document.documentElement.style.height
    const prevBodyHeight = document.body.style.height

    document.documentElement.style.overflow = 'hidden'
    document.documentElement.style.height = '100vh'
    document.body.style.overflow = 'hidden'
    document.body.style.height = '100vh'

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow
      document.documentElement.style.height = prevHtmlHeight
      document.body.style.overflow = prevBodyOverflow
      document.body.style.height = prevBodyHeight
    }
  }, [])

  const validate = () => {
    setEmailError(null)
    setErrorMessage(null)
    const trimmed = email.trim()
    if (!trimmed) {
      setEmailError('Please enter your registered email address.')
      return false
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError('Please enter a valid email address.')
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    setErrorMessage(null)

    try {
      const res = await fetch('/api/users/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
        }),
      })

      if (res.ok) {
        setIsSubmitted(true)
      } else {
        const data = await res.json()
        setErrorMessage(data?.errors?.[0]?.message || 'Failed to send password reset email. Please try again.')
      }
    } catch {
      setErrorMessage('A network error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dariya-auth-wrapper">
      {/* LEFT SECTION: Brand Showcase */}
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
              <span>Security &amp; Account Recovery</span>
            </div>
            <h1 className="dariya-showcase-title">
              Secure Account Authentication &amp; Recovery.
            </h1>
            <p className="dariya-showcase-desc">
              Password recovery requests are signed with time-limited cryptographic tokens to protect administrator credentials.
            </p>
          </div>

          <div className="dariya-features-list">
            <div className="dariya-feature-card">
              <div className="dariya-feature-icon">
                <KeyRound size={20} color="#2DD4BF" />
              </div>
              <div className="dariya-feature-body">
                <h3>Encrypted Reset Links</h3>
                <p>One-time password setup tokens expire automatically within 24 hours.</p>
              </div>
            </div>

            <div className="dariya-feature-card">
              <div className="dariya-feature-icon">
                <ShieldCheck size={20} color="#2DD4BF" />
              </div>
              <div className="dariya-feature-body">
                <h3>Account Protection</h3>
                <p>Deactivated accounts remain strictly locked against unauthorized recovery.</p>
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

      {/* RIGHT SECTION: Form Card */}
      <main className="dariya-auth-form-pane">
        <div className="dariya-login-box">
          <div className="dariya-mobile-logo">
            <img src={cardLogoSrc} alt={siteName} style={{ height: '36px', width: 'auto' }} />
          </div>

          {!isSubmitted ? (
            <>
              <div className="dariya-login-header">
                <h2>Reset Password</h2>
                <p>Enter your administrator email to receive a recovery link</p>
              </div>

              {errorMessage && (
                <div className="dariya-alert-error" role="alert">
                  <AlertCircle size={18} className="dariya-alert-icon" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="dariya-form">
                <div className="dariya-form-group">
                  <label htmlFor="dariya-forgot-email">Email Address</label>
                  <div className={`dariya-input-box ${emailError ? 'has-error' : ''}`}>
                    <Mail size={18} className="dariya-input-icon" />
                    <input
                      id="dariya-forgot-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        if (emailError) setEmailError(null)
                      }}
                      placeholder="admin@dariya.com"
                      autoComplete="email"
                      disabled={loading}
                    />
                  </div>
                  {emailError && <span className="dariya-field-error">{emailError}</span>}
                </div>

                <button type="submit" disabled={loading} className="dariya-submit-btn">
                  {loading ? (
                    <div className="dariya-spinner" />
                  ) : (
                    <>
                      <span>Send Recovery Link</span>
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>

                <div style={{ textAlign: 'center', marginTop: '10px' }}>
                  <Link
                    href="/admin/login"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: '#124B41',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      textDecoration: 'none',
                    }}
                  >
                    <ArrowLeft size={16} />
                    <span>Back to Sign In</span>
                  </Link>
                </div>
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
                Recovery Link Sent
              </h2>
              <p style={{ color: '#64748B', fontSize: '14.5px', lineHeight: '1.6', marginBottom: '28px' }}>
                If an account exists for <strong>{email}</strong>, you will receive a secure password reset link shortly.
              </p>
              <Link
                href="/admin/login"
                className="dariya-submit-btn"
                style={{ textDecoration: 'none' }}
              >
                Return to Sign In
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

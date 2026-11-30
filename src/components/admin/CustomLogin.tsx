'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Zap,
  Sliders,
  Layers,
} from 'lucide-react'
import { useAdminBranding, DEFAULT_ADMIN_BRANDING } from '@/utils/useAdminBranding'

export const CustomLogin: React.FC = () => {
  const { adminLogoUrl, adminLogoDarkUrl, siteName, siteTagline } = useAdminBranding()
  const showcaseLogoSrc = adminLogoDarkUrl || '/images/darya-logo-white.png'
  const cardLogoSrc =
    adminLogoUrl && adminLogoUrl !== DEFAULT_ADMIN_BRANDING.adminLogoUrl
      ? adminLogoUrl
      : '/images/darya-logo.png'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)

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

  // Load remembered email on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedEmail = localStorage.getItem('dariya_remember_email')
      if (savedEmail) {
        setEmail(savedEmail)
        setRememberMe(true)
      }
    }
  }, [])

  const validate = () => {
    let isValid = true
    setEmailError(null)
    setPasswordError(null)
    setErrorMessage(null)

    if (!email.trim()) {
      setEmailError('Email address is required')
      isValid = false
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError('Please enter a valid email address')
      isValid = false
    }

    if (!password) {
      setPasswordError('Password is required')
      isValid = false
    }

    return isValid
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    setErrorMessage(null)

    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        let msg = data.errors?.[0]?.message || data.message || 'Invalid email or password'
        if (
          msg.toLowerCase().includes('deactivated') ||
          msg.toLowerCase().includes('inactive') ||
          data.code === 'ACCOUNT_DEACTIVATED'
        ) {
          msg = 'Your account has been deactivated. Please contact your system administrator.'
        }
        setErrorMessage(msg)
        setLoading(false)
        return
      }

      if (data?.user?.status === 'inactive') {
        setErrorMessage('Your account has been deactivated. Please contact your system administrator.')
        setLoading(false)
        return
      }

      if (rememberMe) {
        localStorage.setItem('dariya_remember_email', email.trim().toLowerCase())
      } else {
        localStorage.removeItem('dariya_remember_email')
      }

      const params = new URLSearchParams(window.location.search)
      const redirectUrl = params.get('redirect') || '/admin'
      window.location.href = redirectUrl
    } catch {
      setErrorMessage('A network error occurred. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="dariya-auth-wrapper">
      {/* LEFT SECTION: Modern Tech Brand Showcase */}
      <aside className="dariya-auth-showcase">
        {/* Ambient background glow */}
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
              <span>Enterprise Admin Portal</span>
            </div>
            <h1 className="dariya-showcase-title">
              Modern Digital Experience &amp; Content Platform.
            </h1>
            <p className="dariya-showcase-desc">
              Centralized platform administration with granular role permissions, high-performance APIs, and unified configuration.
            </p>
          </div>

          <div className="dariya-features-list">
            <div className="dariya-feature-card">
              <div className="dariya-feature-icon">
                <ShieldCheck size={20} color="#2DD4BF" />
              </div>
              <div className="dariya-feature-body">
                <h3>Granular RBAC Security</h3>
                <p>Multi-tiered role governance with field-level access control.</p>
              </div>
            </div>

            <div className="dariya-feature-card">
              <div className="dariya-feature-icon">
                <Zap size={20} color="#2DD4BF" />
              </div>
              <div className="dariya-feature-body">
                <h3>High-Performance Engine</h3>
                <p>Next.js 16 + Payload 3 architecture with instant synchronization.</p>
              </div>
            </div>

            <div className="dariya-feature-card">
              <div className="dariya-feature-icon">
                <Sliders size={20} color="#2DD4BF" />
              </div>
              <div className="dariya-feature-body">
                <h3>Unified Platform Settings</h3>
                <p>Complete control over branding, credentials, and global assets.</p>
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

      {/* RIGHT SECTION: Focused Royal Blue Login Card */}
      <main className="dariya-auth-form-pane">
        <div className="dariya-login-box">
          <div className="dariya-mobile-logo">
            <img src={cardLogoSrc} alt={siteName} style={{ height: '36px', width: 'auto' }} />
          </div>

          <div className="dariya-login-header">
            <h2>Welcome Back</h2>
            <p>Sign in to your administration dashboard</p>
          </div>

          {errorMessage && (
            <div className="dariya-alert-error" role="alert">
              <AlertCircle size={18} className="dariya-alert-icon" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="dariya-form">
            <div className="dariya-form-group">
              <label htmlFor="dariya-email">Email Address</label>
              <div className={`dariya-input-box ${emailError ? 'has-error' : ''}`}>
                <Mail size={18} className="dariya-input-icon" />
                <input
                  id="dariya-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (emailError) setEmailError(null)
                  }}
                  placeholder="admin@dariya.com"
                  autoComplete="username"
                  disabled={loading}
                />
              </div>
              {emailError && <span className="dariya-field-error">{emailError}</span>}
            </div>

            <div className="dariya-form-group">
              <div className="dariya-label-row">
                <label htmlFor="dariya-password">Password</label>
                <Link href="/admin/forgot" className="dariya-forgot-link">
                  Forgot Password?
                </Link>
              </div>
              <div className={`dariya-input-box ${passwordError ? 'has-error' : ''}`}>
                <Lock size={18} className="dariya-input-icon" />
                <input
                  id="dariya-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (passwordError) setPasswordError(null)
                  }}
                  placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                  autoComplete="current-password"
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

            <div className="dariya-remember-row">
              <label className="dariya-checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={loading}
                />
                <span>Remember this device</span>
              </label>
            </div>

            <button type="submit" disabled={loading} className="dariya-submit-btn">
              {loading ? (
                <div className="dariya-spinner" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Users,
  Image as ImageIcon,
  Settings,
  ShieldCheck,
  Activity,
  Database,
  ArrowRight,
  ExternalLink,
  Layers,
  CheckCircle2,
} from 'lucide-react'
import { useAdminBranding } from '@/utils/useAdminBranding'

interface DashboardStats {
  mediaCount: number
  userCount: number
  loading: boolean
}

export const AdminDashboardOverview: React.FC = () => {
  const { siteName, siteTagline } = useAdminBranding()
  const [stats, setStats] = useState<DashboardStats>({
    mediaCount: 0,
    userCount: 1,
    loading: true,
  })

  useEffect(() => {
    let isMounted = true

    async function fetchStats() {
      try {
        const res = await fetch('/api/admin/dashboard-stats', { cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json()
        if (data && isMounted) {
          setStats({
            mediaCount: data.mediaTotal || 0,
            userCount: data.usersTotal || 1,
            loading: false,
          })
        }
      } catch {
        if (isMounted) setStats((prev) => ({ ...prev, loading: false }))
      }
    }

    fetchStats()
    return () => {
      isMounted = false
    }
  }, [])

  return (
    <div style={{ marginBottom: '32px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      {/* 1. Executive Modern Hero Banner with Cafe Street Scene Illustration */}
      <div
        style={{
          position: 'relative',
          borderRadius: '16px',
          padding: '36px 36px',
          color: '#FFFFFF',
          boxShadow: '0 10px 25px -5px rgba(18, 75, 65, 0.18), 0 8px 10px -6px rgba(18, 75, 65, 0.1)',
          overflow: 'hidden',
          marginBottom: '28px',
          backgroundColor: '#124B41',
        }}
      >
        {/* Background Cafe Street Scene Illustration */}
        <img
          src="/images/footer-cafe-scene.png"
          alt="Dariya Platform Illustration"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            width: '65%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'right center',
            opacity: 0.9,
            pointerEvents: 'none',
          }}
        />

        {/* Brand Forest Teal Gradient Overlay for Text Readability */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(90deg, #124B41 0%, #124B41 42%, rgba(18, 75, 65, 0.88) 62%, rgba(18, 75, 65, 0.25) 100%)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ position: 'relative', zIndex: 2, maxWidth: '680px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              background: 'rgba(2, 178, 139, 0.15)',
              border: '1px solid rgba(45, 212, 191, 0.35)',
              borderRadius: '9999px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#2DD4BF',
              marginBottom: '14px',
            }}
          >
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#2DD4BF' }} />
            <span>Dariya Administration System</span>
          </div>

          <h1 style={{ fontSize: '28px', fontWeight: 800, margin: '0 0 10px', letterSpacing: '-0.5px' }}>
            Welcome to {siteName}
          </h1>

          <p style={{ fontSize: '15px', color: '#E2E8F0', lineHeight: '1.6', margin: '0 0 24px' }}>
            {siteTagline || 'Centralized platform administration for content architecture, media assets, user roles, and system configurations.'}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <Link
              href="/admin/collections/users"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                background: '#0D3831',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#FFFFFF',
                borderRadius: '8px',
                fontSize: '13.5px',
                fontWeight: 600,
                textDecoration: 'none',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                transition: 'all 0.15s ease',
              }}
            >
              <Users size={16} />
              <span>Manage Users</span>
            </Link>

            <Link
              href="/admin/globals/site-settings"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                background: 'rgba(255, 255, 255, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: '#FFFFFF',
                borderRadius: '8px',
                fontSize: '13.5px',
                fontWeight: 600,
                textDecoration: 'none',
                backdropFilter: 'blur(8px)',
                transition: 'all 0.15s ease',
              }}
            >
              <Settings size={16} />
              <span>Platform Settings</span>
            </Link>

            <Link
              href="/"
              target="_blank"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                background: 'transparent',
                color: '#94A3B8',
                borderRadius: '8px',
                fontSize: '13.5px',
                fontWeight: 500,
                textDecoration: 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <span>View Site</span>
              <ExternalLink size={14} />
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Platform Status & Metrics Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px',
          marginBottom: '28px',
        }}
      >
        {/* Metric 1: Users */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
          }}
        >
          <div>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>
              Total Users &amp; Admins
            </span>
            <span style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A' }}>
              {stats.loading ? 'â€”' : stats.userCount}
            </span>
          </div>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              background: '#E8F3F1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#124B41',
            }}
          >
            <Users size={22} />
          </div>
        </div>

        {/* Metric 2: Media */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
          }}
        >
          <div>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>
              Media Library Assets
            </span>
            <span style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A' }}>
              {stats.loading ? 'â€”' : stats.mediaCount}
            </span>
          </div>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              background: '#F0FDF4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#16A34A',
            }}
          >
            <ImageIcon size={22} />
          </div>
        </div>

        {/* Metric 3: System Status */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
          }}
        >
          <div>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>
              Core Engine
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981' }} />
              <span style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>Payload 3.0 + Next 16</span>
            </div>
          </div>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              background: '#FAF5FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#9333EA',
            }}
          >
            <Activity size={22} />
          </div>
        </div>

        {/* Metric 4: Database Status */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
          }}
        >
          <div>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748B', display: 'block', marginBottom: '6px' }}>
              Database
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={15} color="#10B981" />
              <span style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>PostgreSQL (dariya)</span>
            </div>
          </div>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              background: '#F0F9FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0284C7',
            }}
          >
            <Database size={22} />
          </div>
        </div>
      </div>

      {/* 3. Core Modules Navigation Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '20px',
        }}
      >
        {/* Card 1: User & Role Permissions */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderTop: '3.5px solid #124B41',
            borderRadius: '14px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <ShieldCheck size={22} color="#124B41" />
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                Access &amp; Role Governance
              </h3>
            </div>
            <p style={{ fontSize: '13.5px', color: '#64748B', lineHeight: '1.5', margin: '0 0 16px' }}>
              Manage team accounts, assign user roles (Super Admin, Publisher, Author, Operations), and customize granular permissions.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderTop: '1px solid #F1F5F9', paddingTop: '16px' }}>
            <Link
              href="/admin/collections/users"
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: '#124B41',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span>Manage Users</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Card 2: Media Management */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderTop: '3.5px solid #10B981',
            borderRadius: '14px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <ImageIcon size={22} color="#10B981" />
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                Digital Asset Management
              </h3>
            </div>
            <p style={{ fontSize: '13.5px', color: '#64748B', lineHeight: '1.5', margin: '0 0 16px' }}>
              Upload, optimize, and categorize images, brand assets, and documents with automatic MIME classification and storage integration.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderTop: '1px solid #F1F5F9', paddingTop: '16px' }}>
            <Link
              href="/admin/collections/media"
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: '#10B981',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span>Open Media Library</span>
              <ArrowRight size={14} />
            </Link>
            <span style={{ color: '#CBD5E1' }}>&bull;</span>
            <Link
              href="/admin/collections/media/create"
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: '#64748B',
                textDecoration: 'none',
              }}
            >
              Upload Asset
            </Link>
          </div>
        </div>

        {/* Card 3: Platform Settings & SMTP */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderTop: '3.5px solid #0284C7',
            borderRadius: '14px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <Settings size={22} color="#0284C7" />
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                Platform Settings &amp; SMTP
              </h3>
            </div>
            <p style={{ fontSize: '13.5px', color: '#64748B', lineHeight: '1.5', margin: '0 0 16px' }}>
              Customize brand logos, contact information, email delivery credentials (Google App Password / Brevo), and theme palette.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderTop: '1px solid #F1F5F9', paddingTop: '16px' }}>
            <Link
              href="/admin/globals/site-settings"
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: '#0284C7',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span>Configure Settings</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

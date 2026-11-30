'use client'

import React, { useEffect, useState, useRef } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@payloadcms/ui'

// Helper to safely extract avatar image URL
const getProfileImageUrl = (img: any): string | null => {
  if (!img) return null
  if (typeof img === 'object' && img?.url) return img.url
  if (typeof img === 'string' && (img.startsWith('/') || img.startsWith('http'))) return img
  return null
}

// Global in-memory cache for fast-path role permissions
let memoryPermissions: any = null
let hasGlobalFetchedMe = false

export const AdminHeaderActions: React.FC = () => {
  const pathname = usePathname()
  const { user } = useAuth()
  const [userData, setUserData] = useState<any>(user || null)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(() => getProfileImageUrl(user?.profileImage))
  const [imgError, setImgError] = useState(false)
  const hasFetchedMeRef = useRef(false)

  // Sync user state whenever useAuth provides or updates user
  useEffect(() => {
    if (user) {
      setUserData(user)
      const directUrl = getProfileImageUrl(user.profileImage)
      if (directUrl) {
        setAvatarUrl(directUrl)
        setImgError(false)
      }
    }
  }, [user])

  // Resolve avatar URL if it is a media ID or if profileImage needs depth resolution
  useEffect(() => {
    const activeUser = userData || user
    if (!activeUser) return

    const rawImg = activeUser.profileImage
    const directUrl = getProfileImageUrl(rawImg)

    if (directUrl) {
      setAvatarUrl(directUrl)
      setImgError(false)
    } else if (typeof rawImg === 'string' && rawImg.length > 0) {
      fetch(`/api/media/${rawImg}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((mediaDoc) => {
          if (mediaDoc?.url) {
            setAvatarUrl(mediaDoc.url)
            setImgError(false)
          }
        })
        .catch(() => {})
    } else if (activeUser.id && !rawImg && !hasGlobalFetchedMe) {
      hasGlobalFetchedMe = true
      fetch('/api/users/me?depth=1')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          const freshUser = data?.user
          if (freshUser) {
            setUserData(freshUser)
            const freshUrl = getProfileImageUrl(freshUser.profileImage)
            if (freshUrl) {
              setAvatarUrl(freshUrl)
              setImgError(false)
            }
          }
        })
        .catch(() => {})
    }
  }, [user?.id, user?.profileImage, userData])

  // Listen for real-time user profile updates dispatched from CustomAccountClient
  useEffect(() => {
    const handleUserUpdated = (e: any) => {
      const updated = e?.detail
      if (updated) {
        setUserData((prev: any) => ({ ...(prev || {}), ...updated }))
        if (updated.profileImage !== undefined) {
          const newUrl = getProfileImageUrl(updated.profileImage)
          setAvatarUrl(newUrl)
          setImgError(false)
        }
      }
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('mz-user-updated', handleUserUpdated)
      return () => window.removeEventListener('mz-user-updated', handleUserUpdated)
    }
  }, [])

  // Dynamic favicon adaptation to light and dark theme
  useEffect(() => {
    try {
      const mql =
        typeof window !== 'undefined' && window.matchMedia
          ? window.matchMedia('(prefers-color-scheme: dark)')
          : null

      const updateFavicon = () => {
        const docTheme =
          typeof document !== 'undefined'
            ? document.documentElement.getAttribute('data-theme')
            : null
        const isDark = docTheme === 'dark' /* Strictly ignore system preference mql.matches */
        const activeIcon = isDark ? '/images/favicon-dark.png' : '/images/favicon-light.png'

        let link = document.getElementById('admin-dynamic-favicon') as HTMLLinkElement
        if (!link) {
          link = document.createElement('link')
          link.id = 'admin-dynamic-favicon'
          link.rel = 'icon'
          link.type = 'image/png'
          document.head.appendChild(link)
        }
        link.href = activeIcon

        const existingIcons = document.querySelectorAll("link[rel*='icon']:not(#admin-dynamic-favicon)")
        existingIcons.forEach((el) => {
          const media = el.getAttribute('media')
          if (media && media.includes('dark')) {
            el.setAttribute('href', '/images/favicon-dark.png')
            el.setAttribute('type', 'image/png')
          } else if (media && media.includes('light')) {
            el.setAttribute('href', '/images/favicon-light.png')
            el.setAttribute('type', 'image/png')
          } else {
            el.setAttribute('href', activeIcon)
          }
        })
      }

      updateFavicon()

      const handleMql = () => updateFavicon()
      if (mql) {
        if (mql.addEventListener) {
          mql.addEventListener('change', handleMql)
        } else if ((mql as any).addListener) {
          ;(mql as any).addListener(handleMql)
        }
      }
    } catch {
      // ignore
    }
  }, [pathname])

  // Dynamically control Save Draft and Publish buttons visibility based on granular role permissions
  useEffect(() => {
    const activeUser = userData || user
    if (!activeUser || typeof document === 'undefined') return

    const role = activeUser.role || (Array.isArray(activeUser.roles) ? activeUser.roles[0] : null)
    if (role === 'admin') {
      document.body.classList.remove('sneat-hide-save-draft')
      document.body.classList.remove('sneat-hide-publish')
      return
    }

    let moduleKey: string | null = null
    if (pathname.includes('/collections/pages')) moduleKey = 'pages'
    else if (pathname.includes('/collections/news')) moduleKey = 'news'
    else if (pathname.includes('/collections/galleries')) moduleKey = 'galleries'
    else if (pathname.includes('/collections/menu-groups')) moduleKey = 'menus'
    else if (pathname.includes('/globals/header')) moduleKey = 'header'
    else if (pathname.includes('/globals/footer')) moduleKey = 'footer'

    if (!moduleKey) {
      document.body.classList.remove('sneat-hide-save-draft')
      document.body.classList.remove('sneat-hide-publish')
      return
    }

    const applyPermissions = (perms: any) => {
      const p = perms?.[moduleKey as string]
      let hasEdit = true
      let hasPublish = true

      if (moduleKey === 'pages' || moduleKey === 'news' || moduleKey === 'galleries') {
        hasEdit = Boolean(p?.canEditAny || p?.canEditOwn)
        hasPublish = Boolean(p?.canPublish)
      } else if (moduleKey === 'menus') {
        hasEdit = Boolean(p?.canManage)
        hasPublish = Boolean(p?.canPublish)
      } else if (moduleKey === 'header' || moduleKey === 'footer') {
        hasEdit = Boolean(p?.canEdit)
        hasPublish = Boolean(p?.canPublish)
      }

      if (!hasEdit) {
        document.body.classList.add('sneat-hide-save-draft')
      } else {
        document.body.classList.remove('sneat-hide-save-draft')
      }

      if (!hasPublish) {
        document.body.classList.add('sneat-hide-publish')
      } else {
        document.body.classList.remove('sneat-hide-publish')
      }
    }

    // 1. Fast-path synchronous check: Content Authors never have publish access
    if (role === 'author') {
      document.body.classList.add('sneat-hide-publish')
    }

    // 2. Fast-path from memory: 0ms synchronous apply, eliminates all FOUC/glitch
    if (memoryPermissions) {
      applyPermissions(memoryPermissions)
    }

    // 3. Background fetch to keep permissions fresh
    fetch('/api/admin/roles-permissions/my-permissions')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.permissions) return
        memoryPermissions = data.permissions
        applyPermissions(data.permissions)
      })
      .catch(() => {})

    return () => {
      document.body.classList.remove('sneat-hide-save-draft')
      document.body.classList.remove('sneat-hide-publish')
    }
  }, [pathname, userData, user])

  // Computed user display details
  const currentUser = userData || user
  const firstName = (currentUser?.firstName || '').trim()
  const lastName = (currentUser?.lastName || '').trim()
  const email = currentUser?.email || ''

  const fullName =
    firstName || lastName
      ? `${firstName}${lastName ? ` ${lastName}` : ''}`
      : email
      ? email.split('@')[0]
      : 'Administrator'

  const userRole = (currentUser?.role || 'admin').toLowerCase()
  const designation = (currentUser?.designation || '').trim()

  const roleLabel =
    userRole === 'admin'
      ? designation || 'Super Admin'
      : userRole === 'publisher' || userRole === 'editor'
      ? 'Publisher'
      : userRole === 'author'
      ? 'Content Author'
      : userRole === 'admissions'
      ? 'Admission Officer'
      : designation || 'Staff Member'

  const initials =
    firstName && lastName
      ? `${firstName[0]}${lastName[0]}`.toUpperCase()
      : (fullName || 'AD').slice(0, 2).toUpperCase()

  return (
    <div className="sneat-header-profile-container">
      <Link
        href="/admin/account"
        className="sneat-header-profile-link"
        title="View & Edit Account Profile"
      >
        <div className="sneat-header-avatar-wrap">
          {avatarUrl && !imgError ? (
            <img
              src={avatarUrl}
              alt={fullName}
              className="sneat-header-avatar-img"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="sneat-header-avatar-fallback">
              <span>{initials}</span>
            </div>
          )}
          <span className="sneat-header-status-indicator" title="Active" />
        </div>

        <div className="sneat-header-profile-info">
          <span className="sneat-header-profile-name">{fullName}</span>
          <span className={`sneat-header-profile-role role-tag-${userRole}`}>
            {roleLabel}
          </span>
        </div>
      </Link>
    </div>
  )
}

export default AdminHeaderActions

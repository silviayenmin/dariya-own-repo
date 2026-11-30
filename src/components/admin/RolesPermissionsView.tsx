'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Search, X, Check, Save } from 'lucide-react'
import { useStepNav } from '@payloadcms/ui'

interface PermissionDef {
  key: string
  label: string
  description?: string
}

interface SectionDef {
  id: string
  title: string
  icon: string
  description: string
  permissions: PermissionDef[]
}

const INITIAL_PERMISSION_SECTIONS: SectionDef[] = [
  {
    id: 'pages',
    title: 'Pages & Content',
    icon: '📄',
    description: 'Control access to manage website pages and block layouts',
    permissions: [
      { key: 'canView', label: 'View Pages in Admin', description: 'Can see the Pages list in sidebar and browse pages' },
      { key: 'canCreate', label: 'Create New Pages', description: 'Can compose and add new pages' },
      { key: 'canEditAny', label: 'Edit Any Page (Global)', description: 'Can modify any page created by any staff member' },
      { key: 'canEditOwn', label: 'Edit Only Own Pages', description: 'Can only modify pages created by their own user account' },
      { key: 'canDelete', label: 'Delete Pages', description: 'Can delete or unpublish pages from the system' },
      { key: 'canPublish', label: 'Publish / Unpublish', description: 'Can publish live or unpublish drafts to the website' },
    ],
  },
  {
    id: 'news',
    title: 'News & Events',
    icon: '📰',
    description: 'Control announcements, circulars, and updates',
    permissions: [
      { key: 'canView', label: 'View News Articles', description: 'Can view circulars and event articles in the admin' },
      { key: 'canCreate', label: 'Create News Articles', description: 'Can draft new news and events posts' },
      { key: 'canEditAny', label: 'Edit Any News Article', description: 'Can modify any news post globally' },
      { key: 'canEditOwn', label: 'Edit Only Own News', description: 'Can only edit news posts created by self' },
      { key: 'canDelete', label: 'Delete News Articles', description: 'Can delete news and event posts' },
      { key: 'canPublish', label: 'Publish / Unpublish News', description: 'Can publish live or unpublish news circulars' },
    ],
  },
  {
    id: 'galleries',
    title: 'Gallery Albums',
    icon: '🖼️',
    description: 'Manage photo galleries and visual assets',
    permissions: [
      { key: 'canView', label: 'View Gallery Albums', description: 'Can browse photo gallery albums' },
      { key: 'canCreate', label: 'Create Gallery Albums', description: 'Can create photo albums and photo grids' },
      { key: 'canEditAny', label: 'Edit Any Gallery Album', description: 'Can modify any album across the platform' },
      { key: 'canEditOwn', label: 'Edit Only Own Albums', description: 'Can only edit albums created by self' },
      { key: 'canDelete', label: 'Delete Gallery Albums', description: 'Can delete photo albums' },
      { key: 'canPublish', label: 'Publish / Unpublish Galleries', description: 'Can publish live or unpublish photo albums' },
    ],
  },
  {
    id: 'media',
    title: 'Media Library',
    icon: '📁',
    description: 'Manage uploads, photos, logos, documents, and brochures',
    permissions: [
      { key: 'canView', label: 'Access Media Library', description: 'Can browse the asset library in admin' },
      { key: 'canUpload', label: 'Upload New Media Assets', description: 'Can upload images, banners, and documents' },
      { key: 'canDelete', label: 'Delete Media Assets', description: 'Can permanently remove media files from AWS S3' },
    ],
  },
  {
    id: 'menus',
    title: 'Menu Groups & Navigation',
    icon: '📂',
    description: 'Manage header navigation, footer links, and quick link menus',
    permissions: [
      { key: 'canView', label: 'View Menu Groups', description: 'Can view menu listings in admin' },
      { key: 'canManage', label: 'Create & Update Navigation', description: 'Can edit header and footer menu dropdowns' },
      { key: 'canDelete', label: 'Delete Menu Groups', description: 'Can delete menu groupings' },
      { key: 'canPublish', label: 'Publish / Unpublish Menu Groups', description: 'Can publish live or unpublish menu navigation groups' },
    ],
  },
  {
    id: 'header',
    title: 'Header Navigation Global',
    icon: '🔝',
    description: 'Header branding, navigation links, and portal actions',
    permissions: [
      { key: 'canView', label: 'View Header in Admin', description: 'Can see Header configuration' },
      { key: 'canEdit', label: 'Edit Header Configuration', description: 'Can update header links, buttons, and navigation' },
      { key: 'canPublish', label: 'Publish / Unpublish Header', description: 'Can publish live header branding' },
    ],
  },
  {
    id: 'footer',
    title: 'Footer Branding Global',
    icon: '🔻',
    description: 'Footer columns, contact details, social handles, and copyright notice',
    permissions: [
      { key: 'canView', label: 'View Footer in Admin', description: 'Can see Footer in administration' },
      { key: 'canEdit', label: 'Edit Footer Configuration', description: 'Can update footer links, columns, and copyright notice' },
      { key: 'canPublish', label: 'Publish / Unpublish Footer', description: 'Can publish live footer links and columns' },
    ],
  },
  {
    id: 'admissions',
    title: 'Operations & Workflow',
    icon: '💼',
    description: 'Manage operational workflow data, user inquiries, and submissions',
    permissions: [
      { key: 'canView', label: 'View Inquiries & Submissions', description: 'Can access and view submission records' },
      { key: 'canManage', label: 'Process & Update Records', description: 'Can update record status and follow-ups' },
      { key: 'canDelete', label: 'Delete Records', description: 'Can delete submission entries' },
    ],
  },
  {
    id: 'system',
    title: 'System Administration',
    icon: '⚙️',
    description: 'Global settings, user credentials, email dispatch, and platform configuration',
    permissions: [
      { key: 'canManageUsers', label: 'Manage Platform Users', description: 'Create, edit, deactivate, or delete user accounts' },
      { key: 'canEditRoles', label: 'Configure Roles & Permissions', description: 'Modify the permissions matrix (Super Admin only)' },
      { key: 'canEditSiteSettings', label: 'Edit Site Settings', description: 'Update SEO, platform info, and global branding' },
      { key: 'canEditEmailSettings', label: 'Edit Email Settings', description: 'Configure SMTP and automated notifications' },
    ],
  },
]

const ROLE_META: Record<string, { label: string; badgeClass: string; icon: string; desc: string }> = {
  admin: {
    label: 'Super Admin',
    badgeClass: 'sneat-badge--admin',
    icon: '👑',
    desc: 'Full system control & user management (Locked)',
  },
  publisher: {
    label: 'Publisher',
    badgeClass: 'sneat-badge--publisher',
    icon: '📢',
    desc: 'Can publish and edit content & navigation',
  },
  author: {
    label: 'Content Author',
    badgeClass: 'sneat-badge--author',
    icon: '📝',
    desc: 'Can create drafts and edit own content',
  },
  admissions: {
    label: 'Admission Officer',
    badgeClass: 'sneat-badge--admissions',
    icon: '🎓',
    desc: 'Specialized access for admission enquiries',
  },
}

export const RolesPermissionsView: React.FC = () => {
  const [roles, setRoles] = useState<any[]>([])
  const [sections, setSections] = useState<SectionDef[]>(INITIAL_PERMISSION_SECTIONS)
  const [loading, setLoading] = useState<boolean>(true)
  const [saving, setSaving] = useState<boolean>(false)
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false)
  const { setStepNav } = useStepNav()

  useEffect(() => {
    setStepNav([
      {
        label: 'Roles & Permissions',
        url: '/admin/collections/role-permissions',
      },
    ])
  }, [setStepNav])
  const [searchTerm, setSearchTerm] = useState<string>('')
  const [activeTab, setActiveTab] = useState<string>('all')

  // Load roles on mount
  useEffect(() => {
    fetchRoles()
  }, [])

  const fetchRoles = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/roles-permissions')
      const data = await res.json()
      if (data?.success && Array.isArray(data.roles)) {
        setRoles(data.roles)
        if (Array.isArray(data.sections) && data.sections.length > 0) {
          setSections(data.sections)
        }
      }
    } catch (err) {
      console.error('Failed to load roles:', err)
    } finally {
      setLoading(false)
    }
  }

  // Handle toggling a single checkbox
  const handleToggle = (roleSlug: string, sectionId: string, permKey: string) => {
    if (roleSlug === 'admin') return // Super Admin always locked to true

    setRoles((prev) =>
      prev.map((role) => {
        if (role.slug !== roleSlug) return role
        const sectionData = role[sectionId] || {}
        const currentValue = Boolean(sectionData[permKey])
        return {
          ...role,
          [sectionId]: {
            ...sectionData,
            [permKey]: !currentValue,
          },
        }
      }),
    )
  }

  // Handle Select All for a role within a section
  const handleToggleSectionForRole = (roleSlug: string, section: SectionDef, grantAll: boolean) => {
    if (roleSlug === 'admin') return

    setRoles((prev) =>
      prev.map((role) => {
        if (role.slug !== roleSlug) return role
        const sectionData = { ...(role[section.id] || {}) }
        section.permissions.forEach((p) => {
          sectionData[p.key] = grantAll
        })
        return {
          ...role,
          [section.id]: sectionData,
        }
      }),
    )
  }

  // Save changes to backend
  const handleSave = async () => {
    setSaving(true)
    setSaveSuccess(false)
    try {
      const res = await fetch('/api/admin/roles-permissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roles }),
      })
      const data = await res.json()
      if (data?.success) {
        setSaveSuccess(true)
        setTimeout(() => setSaveSuccess(false), 4000)
      } else {
        alert(data?.error || 'Failed to save permissions.')
      }
    } catch {
      alert('Error connecting to server. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  // Reset to default presets
  const handleReset = async () => {
    if (!confirm('Are you sure you want to reset all role permissions to platform defaults?')) return
    setLoading(true)
    try {
      const res = await fetch('/api/admin/roles-permissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reset: true }),
      })
      const data = await res.json()
      if (data?.success) {
        await fetchRoles()
      } else {
        alert(data?.error || 'Failed to reset defaults.')
      }
    } catch {
      alert('Error resetting defaults. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Filter sections and permissions
  const filteredSections = useMemo(() => {
    return sections.filter((sec) => {
      if (activeTab !== 'all' && sec.id !== activeTab) return false
      if (!searchTerm.trim()) return true

      const query = searchTerm.toLowerCase()
      const matchesTitle = sec.title.toLowerCase().includes(query)
      const matchesPerm = sec.permissions.some(
        (p) => p.label.toLowerCase().includes(query) || (p.description && p.description.toLowerCase().includes(query)),
      )
      return matchesTitle || matchesPerm
    })
  }, [searchTerm, activeTab])

  if (loading) {
    return (
      <div className="sneat-roles-loading-state">
        <div className="sneat-spinner-ring" />
        <p>Loading Roles & Permissions Matrix...</p>
      </div>
    )
  }

  // Extract roles in standard order
  const displayRoles = roles.length > 0 ? roles : []

  return (
    <div className="sneat-roles-page">
      {/* 1. Header Banner */}
      <div className="sneat-roles-header">
        <div className="sneat-roles-header__left">
          <div className="sneat-roles-badge">Security & Access Control</div>
          <h1 className="sneat-roles-title">Roles & Permissions Matrix</h1>
          <p className="sneat-roles-subtitle">
            Configure default permissions and granular access checkboxes for Dariya team roles. Changes take effect instantly.
          </p>
        </div>

        <div className="sneat-roles-header__actions">
          <button
            type="button"
            className="sneat-btn sneat-btn--secondary"
            onClick={handleReset}
            disabled={saving}
          >
            Reset Defaults
          </button>

          <button
            type="button"
            className={`sneat-btn sneat-btn--primary ${saving ? 'is-loading' : ''} ${saveSuccess ? 'is-success' : ''}`}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? (
              <>
                <span className="sneat-spinner-inline" />
                Saving Changes...
              </>
            ) : saveSuccess ? (
              <>
                <Check size={16} /> Saved!
              </>
            ) : (
              <>
                <Save size={16} /> Save Permissions
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Quick Role Stat Cards */}
      <div className="sneat-role-cards-grid">
        {displayRoles.map((r) => {
          const meta = ROLE_META[r.slug] || {
            label: r.name || r.slug,
            badgeClass: 'sneat-badge--admin',
            icon: '🛡️',
            desc: r.description || '',
          }
          return (
            <div key={r.slug} className={`sneat-role-card ${r.slug === 'admin' ? 'is-admin' : ''}`}>
              <div className="sneat-role-card__header">
                <span className="sneat-role-card__icon">{meta.icon}</span>
                <span className={`sneat-role-badge ${meta.badgeClass}`}>{meta.label}</span>
              </div>
              <p className="sneat-role-card__desc">{meta.desc}</p>
              <div className="sneat-role-card__footer">
                <span className="sneat-role-card__key">Key: <code>{r.slug}</code></span>
                {r.slug === 'admin' ? (
                  <span className="sneat-role-card__status is-locked">🔒 Full Access</span>
                ) : (
                  <span className="sneat-role-card__status is-customizable">⚙️ Customizable</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* 3. Toolbar: Search Bar & Module Tabs */}
      <div className="sneat-roles-toolbar">
        <div className="sneat-roles-toolbar__top">
          <div className="sneat-roles-search">
            <Search className="sneat-search-svg" size={17} />
            <input
              type="text"
              placeholder="Search permissions or capabilities (e.g. create, delete, upload)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="sneat-search-input"
            />
            {searchTerm && (
              <button
                type="button"
                className="sneat-search-clear"
                onClick={() => setSearchTerm('')}
                title="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {searchTerm && (
            <div className="sneat-search-tag">
              Filtering: <strong>&ldquo;{searchTerm}&rdquo;</strong>
            </div>
          )}
        </div>

        <div className="sneat-roles-tabs">
          <button
            type="button"
            className={`sneat-tab-btn ${activeTab === 'all' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Modules
          </button>
          {sections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className={`sneat-tab-btn ${activeTab === sec.id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(sec.id)}
            >
              <span>{sec.icon}</span> {sec.title}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Permissions Matrix Table */}
      <div className="sneat-matrix-card">
        <div className="sneat-matrix-table-wrap">
          <table className="sneat-matrix-table">
            <thead>
              <tr>
                <th className="sneat-th-feature">
                  <span>Capability / Permission Feature</span>
                </th>
                {displayRoles.map((r) => {
                  const meta = ROLE_META[r.slug] || { label: r.name, icon: '🛡️' }
                  return (
                    <th key={r.slug} className={`sneat-th-role ${r.slug === 'admin' ? 'is-admin-col' : ''}`}>
                      <div className="sneat-th-role-inner">
                        <span className="sneat-th-icon">{meta.icon}</span>
                        <span className="sneat-th-name">{meta.label}</span>
                      </div>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {filteredSections.map((section) => (
                <React.Fragment key={section.id}>
                  {/* Section Header Row */}
                  <tr className="sneat-matrix-section-row">
                    <td colSpan={displayRoles.length + 1}>
                      <div className="sneat-section-row-content">
                        <div className="sneat-section-title-wrap">
                          <span className="sneat-section-icon">{section.icon}</span>
                          <span className="sneat-section-title">{section.title}</span>
                          <span className="sneat-section-desc">— {section.description}</span>
                        </div>
                      </div>
                    </td>
                  </tr>

                  {/* Section Permission Rows */}
                  {section.permissions.map((perm) => (
                    <tr key={`${section.id}-${perm.key}`} className="sneat-matrix-item-row">
                      <td className="sneat-td-feature">
                        <div className="sneat-feature-wrap">
                          <span className="sneat-feature-name">{perm.label}</span>
                          {perm.description && (
                            <span className="sneat-feature-desc">{perm.description}</span>
                          )}
                        </div>
                      </td>

                      {displayRoles.map((role) => {
                        const isSuperAdmin = role.slug === 'admin'
                        const isChecked = isSuperAdmin ? true : Boolean(role[section.id]?.[perm.key])

                        return (
                          <td
                            key={`${role.slug}-${section.id}-${perm.key}`}
                            className={`sneat-td-checkbox ${isSuperAdmin ? 'is-admin-col' : ''}`}
                            onClick={() => !isSuperAdmin && handleToggle(role.slug, section.id, perm.key)}
                          >
                            <label className="sneat-checkbox-container" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                disabled={isSuperAdmin}
                                onChange={() => handleToggle(role.slug, section.id, perm.key)}
                                className="sneat-matrix-checkbox-input"
                              />
                              <span className={`sneat-checkbox-custom ${isChecked ? 'is-checked' : ''} ${isSuperAdmin ? 'is-disabled' : ''}`}>
                                {isChecked && <span className="sneat-check-tick">✓</span>}
                              </span>
                            </label>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </React.Fragment>
              ))}

              {filteredSections.length === 0 && (
                <tr>
                  <td colSpan={displayRoles.length + 1} className="sneat-empty-search">
                    No permissions match your search query &quot;{searchTerm}&quot;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Sticky Bottom Action Bar */}
      <div className="sneat-sticky-bottom-bar">
        <div className="sneat-sticky-bottom-bar__info">
          <span className="sneat-live-pill">🟢 Live Enforced</span>
          <span>Granular access rules apply to API requests and CMS UI immediately upon saving.</span>
        </div>
        <div className="sneat-sticky-bottom-bar__buttons">
          <button
            type="button"
            className="sneat-btn sneat-btn--secondary"
            onClick={handleReset}
            disabled={saving}
          >
            Reset Defaults
          </button>
          <button
            type="button"
            className={`sneat-btn sneat-btn--primary ${saving ? 'is-loading' : ''} ${saveSuccess ? 'is-success' : ''}`}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? (
              <>
                <span className="sneat-spinner-inline" /> Saving...
              </>
            ) : saveSuccess ? (
              <>
                <Check size={16} /> Saved!
              </>
            ) : (
              <>
                <Save size={16} /> Save Permissions
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default RolesPermissionsView


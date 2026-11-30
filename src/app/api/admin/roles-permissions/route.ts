import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { headers } from 'next/headers'
import { DEFAULT_ROLES } from '@/scripts/seedRoles'
import { clearPermissionsCache } from '@/access/roles'

export const dynamic = 'force-dynamic'
export const revalidate = 0

// Helper to build full list of dynamic sections from Payload runtime config
function buildDynamicSections(payload: any) {
  const coreSectionIds = new Set(['pages', 'news', 'galleries', 'media', 'menus', 'header', 'footer', 'admissions', 'system'])

  // 1. Core Default Sections
  const dynamicSections: any[] = [
    {
      id: 'pages',
      title: 'Pages & Content',
      icon: '📄',
      description: 'Control access to manage website pages and block layouts',
      group: 'Collections',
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
      description: 'Control announcements, events, and circulars',
      group: 'Collections',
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
      description: 'Manage photo galleries, annual days, and sports events',
      group: 'Collections',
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
      group: 'Collections',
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
      group: 'Collections',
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
      description: 'Header branding, quick utility links, announcement bar, and portal buttons',
      group: 'Globals',
      permissions: [
        { key: 'canView', label: 'View Header in Admin', description: 'Can see Header global in sidebar' },
        { key: 'canEdit', label: 'Edit Header Configuration', description: 'Can update header quick links, buttons, and top bar' },
        { key: 'canPublish', label: 'Publish / Unpublish Header', description: 'Can publish live header branding and top bar updates' },
      ],
    },
    {
      id: 'footer',
      title: 'Footer Branding Global',
      icon: '🔻',
      description: 'Footer columns, contact details, social handles, and copyright notice',
      group: 'Globals',
      permissions: [
        { key: 'canView', label: 'View Footer in Admin', description: 'Can see Footer global in sidebar' },
        { key: 'canEdit', label: 'Edit Footer Configuration', description: 'Can update footer links, columns, and copyright notice' },
        { key: 'canPublish', label: 'Publish / Unpublish Footer', description: 'Can publish live footer links, columns, and copyright' },
      ],
    },
    {
      id: 'admissions',
      title: 'Admission Enquiries',
      icon: '🎓',
      description: 'Manage prospective student applications and admission parent enquiries',
      group: 'Collections',
      permissions: [
        { key: 'canView', label: 'View Student Enquiries', description: 'Can access and view admission submissions' },
        { key: 'canManage', label: 'Process & Update Records', description: 'Can update enquiry status and follow-ups' },
        { key: 'canDelete', label: 'Delete Enquiry Records', description: 'Can delete enquiry entries' },
      ],
    },
  ]

  // 2. Scan for ANY future or custom collections added to payload.config
  const ignoredCollections = new Set(['users', 'role-permissions', 'menu-groups', 'enquiries'])
  if (Array.isArray(payload.config.collections)) {
    for (const col of payload.config.collections) {
      if (coreSectionIds.has(col.slug) || ignoredCollections.has(col.slug)) {
        continue
      }
      const plural = typeof col.labels?.plural === 'string' ? col.labels.plural : (col.slug.charAt(0).toUpperCase() + col.slug.slice(1))
      const singular = typeof col.labels?.singular === 'string' ? col.labels.singular : col.slug
      
      dynamicSections.push({
        id: col.slug,
        title: plural,
        icon: '📦',
        description: col.admin?.description || `Access control and granular permissions for ${plural}`,
        group: col.admin?.group || 'Collections',
        permissions: [
          { key: 'canView', label: `View ${plural} in Admin`, description: `Can see ${plural} in admin sidebar and browse entries` },
          { key: 'canCreate', label: `Create New ${singular}`, description: `Can draft and compose new ${plural}` },
          { key: 'canEditAny', label: `Edit Any ${singular} (Global)`, description: `Can modify any ${plural} created across the platform` },
          { key: 'canEditOwn', label: `Edit Only Own ${plural}`, description: `Can only modify ${plural} created by their own user account` },
          { key: 'canDelete', label: `Delete ${plural}`, description: `Can delete or remove ${plural} records` },
          { key: 'canPublish', label: `Publish / Unpublish ${plural}`, description: `Can publish live or unpublish drafts to the website` },
        ],
      })
    }
  }

  // 3. Scan for ANY future or custom globals added to payload.config
  const ignoredGlobals = new Set(['header', 'footer', 'site-settings', 'seo-settings', 'email-settings'])
  if (Array.isArray(payload.config.globals)) {
    for (const glob of payload.config.globals) {
      if (coreSectionIds.has(glob.slug) || ignoredGlobals.has(glob.slug)) {
        continue
      }
      const title = typeof glob.label === 'string' ? glob.label : (glob.slug.charAt(0).toUpperCase() + glob.slug.slice(1))
      
      dynamicSections.push({
        id: glob.slug,
        title: `${title} Global`,
        icon: '🌐',
        description: glob.admin?.description || `Access control and configuration for ${title} global`,
        group: glob.admin?.group || 'Globals',
        permissions: [
          { key: 'canView', label: `View ${title} in Admin`, description: `Can see ${title} in admin sidebar` },
          { key: 'canEdit', label: `Edit ${title} Configuration`, description: `Can update ${title} global configuration` },
          { key: 'canPublish', label: `Publish / Unpublish ${title}`, description: `Can publish live changes for ${title}` },
        ],
      })
    }
  }

  // 4. Always add System Administration at the end
  dynamicSections.push({
    id: 'system',
    title: 'System Administration',
    icon: '⚙️',
    description: 'Global settings, staff credentials, email dispatch, and theme configuration',
    group: 'Settings',
    permissions: [
      { key: 'canManageUsers', label: 'Manage Staff Users', description: 'Create, edit, deactivate, or delete staff accounts' },
      { key: 'canEditRoles', label: 'Configure Roles & Permissions', description: 'Modify the permissions matrix (Super Admin only)' },
      { key: 'canEditSiteSettings', label: 'Edit Site Settings', description: 'Update SEO, platform info, and global branding' },
      { key: 'canEditEmailSettings', label: 'Edit Email Settings', description: 'Configure SMTP and automated notifications' },
    ],
  })

  return dynamicSections
}

export async function GET(req: Request) {
  try {
    const payload = await getPayload({ config: await configPromise })
    const headersList = await headers()
    let { user: currentUser } = await payload.auth({ headers: req.headers })
    if (!currentUser) {
      const authRes = await payload.auth({ headers: headersList })
      currentUser = authRes.user
    }

    if (!currentUser || (currentUser as any).role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Super Administrators can view roles permissions.' },
        { status: 403 },
      )
    }

    // Fetch existing docs
    const res = await payload.find({
      collection: 'role-permissions',
      limit: 10,
      overrideAccess: true,
      pagination: false,
    })

    let existingDocs = res?.docs || []

    // If any default roles are missing, create them automatically
    for (const defRole of DEFAULT_ROLES) {
      const found = existingDocs.find((d: any) => d.slug === defRole.slug)
      if (!found) {
        try {
          const created = await payload.create({
            collection: 'role-permissions',
            data: defRole as any,
            overrideAccess: true,
          })
          existingDocs.push(created)
        } catch {
          // ignore creation error if already created concurrently
        }
      }
    }

    // Dynamic sections built dynamically from payload.config
    const dynamicSections = buildDynamicSections(payload)

    // Ensure all existing docs have latest structure
    for (const doc of existingDocs) {
      const def = DEFAULT_ROLES.find((d: any) => d.slug === doc.slug)
      if (def) {
        let changed = false
        const patch: Record<string, any> = {}

        if (!doc.header) {
          doc.header = { ...def.header }
          patch.header = doc.header
          changed = true
        } else if (doc.header.canPublish === undefined) {
          doc.header.canPublish = def.header.canPublish
          patch.header = doc.header
          changed = true
        }

        if (!doc.footer) {
          doc.footer = { ...def.footer }
          patch.footer = doc.footer
          changed = true
        } else if (doc.footer.canPublish === undefined) {
          doc.footer.canPublish = def.footer.canPublish
          patch.footer = doc.footer
          changed = true
        }

        if (doc.menus && doc.menus.canPublish === undefined) {
          doc.menus.canPublish = def.menus.canPublish
          patch.menus = doc.menus
          changed = true
        }

        if (doc.news && doc.news.canPublish === undefined) {
          doc.news.canPublish = def.news.canPublish
          patch.news = doc.news
          changed = true
        }

        if (doc.galleries && doc.galleries.canPublish === undefined) {
          doc.galleries.canPublish = def.galleries.canPublish
          patch.galleries = doc.galleries
          changed = true
        }

        if (doc.slug === 'publisher') {
          if (!doc.header.canView && !doc.header.canEdit) {
            doc.header.canView = true
            doc.header.canEdit = true
            doc.header.canPublish = true
            patch.header = doc.header
            changed = true
          }
          if (!doc.footer.canView && !doc.footer.canEdit) {
            doc.footer.canView = true
            doc.footer.canEdit = true
            doc.footer.canPublish = true
            patch.footer = doc.footer
            changed = true
          }
          if (!doc.menus) {
            doc.menus = { ...def.menus }
            patch.menus = doc.menus
            changed = true
          } else if (doc.menus.canPublish === undefined || !doc.menus.canPublish) {
            doc.menus.canPublish = true
            patch.menus = doc.menus
            changed = true
          }
        }

        if (changed) {
          try {
            await payload.update({
              collection: 'role-permissions',
              id: doc.id,
              data: patch as any,
              overrideAccess: true,
            })
          } catch {
            // ignore
          }
        }
      }
    }

    // Sort order: admin, publisher, author, admissions
    const order = ['admin', 'publisher', 'author', 'admissions']
    const sorted = [...existingDocs].sort((a: any, b: any) => {
      const idxA = order.indexOf(a.slug)
      const idxB = order.indexOf(b.slug)
      return (idxA >= 0 ? idxA : 99) - (idxB >= 0 ? idxB : 99)
    })

    // Merge customPermissions into each role object so new dynamic collection keys are top-level
    const formattedRoles = sorted.map((d: any) => {
      const custom = d.customPermissions && typeof d.customPermissions === 'object' ? d.customPermissions : {}
      return {
        ...custom,
        ...d,
      }
    })

    return NextResponse.json({
      success: true,
      roles: formattedRoles,
      sections: dynamicSections,
    })
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to load roles & permissions' },
      { status: 500 },
    )
  }
}

export async function POST(req: Request) {
  try {
    const payload = await getPayload({ config: await configPromise })
    const headersList = await headers()
    let { user: currentUser } = await payload.auth({ headers: req.headers })
    if (!currentUser) {
      const authRes = await payload.auth({ headers: headersList })
      currentUser = authRes.user
    }

    if (!currentUser || (currentUser as any).role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Super Administrators can update permissions.' },
        { status: 403 },
      )
    }

    const body = await req.json().catch(() => ({}))
    const { roles, reset = false } = body || {}

    // Handle full reset to defaults
    if (reset) {
      for (const def of DEFAULT_ROLES) {
        const existing = await payload.find({
          collection: 'role-permissions',
          where: { slug: { equals: def.slug } },
          limit: 1,
          overrideAccess: true,
        })
        if (existing.docs.length > 0) {
          await payload.update({
            collection: 'role-permissions',
            id: existing.docs[0].id,
            data: {
              ...def,
              customPermissions: {},
            } as any,
            overrideAccess: true,
          })
        }
      }
      clearPermissionsCache()
      return NextResponse.json({
        success: true,
        message: 'All roles & permissions successfully reset to platform defaults!',
      })
    }

    if (!Array.isArray(roles) || roles.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid roles data payload.' },
        { status: 400 },
      )
    }

    const standardFields = new Set([
      'id', 'name', 'slug', 'description', 'updatedAt', 'createdAt',
      'pages', 'news', 'galleries', 'media', 'menus', 'header', 'footer', 'admissions', 'system', 'customPermissions'
    ])

    for (const r of roles) {
      if (!r.slug) continue

      const existing = await payload.find({
        collection: 'role-permissions',
        where: { slug: { equals: r.slug } },
        limit: 1,
        overrideAccess: true,
      })

      // Extract any dynamic/future collections or globals into customPermissions
      const existingDoc = existing.docs[0] as any
      const existingCustom = existingDoc?.customPermissions && typeof existingDoc.customPermissions === 'object'
        ? existingDoc.customPermissions
        : {}
      const customPermissions: Record<string, any> = { ...existingCustom, ...((r as any).customPermissions || {}) }

      for (const [key, val] of Object.entries(r)) {
        if (!standardFields.has(key) && typeof val === 'object' && val !== null) {
          customPermissions[key] = val
        }
      }

      const updateData: Record<string, any> = {
        name: r.name,
        description: r.description,
        pages: r.pages,
        news: r.news,
        galleries: r.galleries,
        media: r.media,
        menus: r.menus,
        header: r.header,
        footer: r.footer,
        admissions: r.admissions,
        system: r.system,
        customPermissions,
      }

      if (existing.docs.length > 0) {
        await payload.update({
          collection: 'role-permissions',
          id: existing.docs[0].id,
          data: updateData as any,
          overrideAccess: true,
        })
      } else {
        await payload.create({
          collection: 'role-permissions',
          data: {
            ...updateData,
            slug: r.slug,
          } as any,
          overrideAccess: true,
        })
      }
    }

    clearPermissionsCache()

    return NextResponse.json({
      success: true,
      message: 'Roles & Permissions updated successfully!',
    })
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to update roles & permissions' },
      { status: 500 },
    )
  }
}

import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'

export const DEFAULT_ROLES = [
  {
    name: 'Super Admin',
    slug: 'admin',
    description: 'Full system control, user management, global settings, and all CMS collections.',
    pages: {
      canView: true,
      canCreate: true,
      canEditAny: true,
      canEditOwn: false,
      canDelete: true,
      canPublish: true,
    },
    news: {
      canView: true,
      canCreate: true,
      canEditAny: true,
      canEditOwn: false,
      canDelete: true,
      canPublish: true,
    },
    galleries: {
      canView: true,
      canCreate: true,
      canEditAny: true,
      canEditOwn: false,
      canDelete: true,
      canPublish: true,
    },
    media: {
      canView: true,
      canUpload: true,
      canDelete: true,
    },
    menus: {
      canView: true,
      canManage: true,
      canDelete: true,
      canPublish: true,
    },
    header: {
      canView: true,
      canEdit: true,
      canPublish: true,
    },
    footer: {
      canView: true,
      canEdit: true,
      canPublish: true,
    },
    admissions: {
      canView: true,
      canManage: true,
      canDelete: true,
    },
    system: {
      canManageUsers: true,
      canEditRoles: true,
      canEditSiteSettings: true,
      canEditEmailSettings: true,
      canEditHeaderFooter: true,
    },
  },
  {
    name: 'Publisher',
    slug: 'publisher',
    description: 'Can create, edit, publish, and delete all pages, news circulars, media collections, and menus.',
    pages: {
      canView: true,
      canCreate: true,
      canEditAny: true,
      canEditOwn: false,
      canDelete: true,
      canPublish: true,
    },
    news: {
      canView: true,
      canCreate: true,
      canEditAny: true,
      canEditOwn: false,
      canDelete: true,
      canPublish: true,
    },
    galleries: {
      canView: true,
      canCreate: true,
      canEditAny: true,
      canEditOwn: false,
      canDelete: true,
      canPublish: true,
    },
    media: {
      canView: true,
      canUpload: true,
      canDelete: true,
    },
    menus: {
      canView: true,
      canManage: true,
      canDelete: false,
      canPublish: true,
    },
    header: {
      canView: true,
      canEdit: true,
      canPublish: true,
    },
    footer: {
      canView: true,
      canEdit: true,
      canPublish: true,
    },
    admissions: {
      canView: false,
      canManage: false,
      canDelete: false,
    },
    system: {
      canManageUsers: false,
      canEditRoles: false,
      canEditSiteSettings: false,
      canEditEmailSettings: false,
      canEditHeaderFooter: true,
    },
  },
  {
    name: 'Content Author',
    slug: 'author',
    description: 'Can create content and drafts, but can only edit documents they personally created.',
    pages: {
      canView: true,
      canCreate: true,
      canEditAny: false,
      canEditOwn: true,
      canDelete: false,
      canPublish: false,
    },
    news: {
      canView: true,
      canCreate: true,
      canEditAny: false,
      canEditOwn: true,
      canDelete: false,
      canPublish: false,
    },
    galleries: {
      canView: true,
      canCreate: true,
      canEditAny: false,
      canEditOwn: true,
      canDelete: false,
      canPublish: false,
    },
    media: {
      canView: true,
      canUpload: true,
      canDelete: false,
    },
    menus: {
      canView: false,
      canManage: false,
      canDelete: false,
      canPublish: false,
    },
    header: {
      canView: false,
      canEdit: false,
      canPublish: false,
    },
    footer: {
      canView: false,
      canEdit: false,
      canPublish: false,
    },
    admissions: {
      canView: false,
      canManage: false,
      canDelete: false,
    },
    system: {
      canManageUsers: false,
      canEditRoles: false,
      canEditSiteSettings: false,
      canEditEmailSettings: false,
      canEditHeaderFooter: false,
    },
  },
  {
    name: 'Operations Manager',
    slug: 'admissions',
    description: 'Specialized access to administrative records, operational data, and submissions.',
    pages: {
      canView: false,
      canCreate: false,
      canEditAny: false,
      canEditOwn: false,
      canDelete: false,
      canPublish: false,
    },
    news: {
      canView: false,
      canCreate: false,
      canEditAny: false,
      canEditOwn: false,
      canDelete: false,
      canPublish: false,
    },
    galleries: {
      canView: false,
      canCreate: false,
      canEditAny: false,
      canEditOwn: false,
      canDelete: false,
      canPublish: false,
    },
    media: {
      canView: false,
      canUpload: false,
      canDelete: false,
    },
    menus: {
      canView: false,
      canManage: false,
      canDelete: false,
      canPublish: false,
    },
    header: {
      canView: false,
      canEdit: false,
      canPublish: false,
    },
    footer: {
      canView: false,
      canEdit: false,
      canPublish: false,
    },
    admissions: {
      canView: true,
      canManage: true,
      canDelete: false,
    },
    system: {
      canManageUsers: false,
      canEditRoles: false,
      canEditSiteSettings: false,
      canEditEmailSettings: false,
      canEditHeaderFooter: false,
    },
  },
]

export async function seedRoles() {
  try {
    const payloadConfig = await config
    const payload = await getPayload({ config: payloadConfig })

    console.log('🌱 Seeding Roles & Permissions...')

    for (const roleData of DEFAULT_ROLES) {
      const existing = await payload.find({
        collection: 'role-permissions',
        where: {
          slug: {
            equals: roleData.slug,
          },
        },
        limit: 1,
      })

      if (existing.docs.length > 0) {
        console.log(`ℹ️ Role "${roleData.name}" (${roleData.slug}) already exists. Skipping.`)
      } else {
        await payload.create({
          collection: 'role-permissions',
          data: roleData as any,
        })
        console.log(`✅ Created role: "${roleData.name}" (${roleData.slug})`)
      }
    }

    console.log('🎉 Roles & Permissions seeding finished successfully!')
  } catch (err) {
    console.error('❌ Error seeding roles:', err)
  }
}

if (process.argv[1]?.endsWith('seedRoles.ts') || process.argv[1]?.endsWith('seedRoles.js')) {
  seedRoles().then(() => process.exit(0))
}


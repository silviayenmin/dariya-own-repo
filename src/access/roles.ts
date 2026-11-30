import type { Access, FieldAccess, Where } from 'payload'

export type UserRole = 'admin' | 'publisher' | 'editor' | 'author' | 'admissions'

export const ROLES: { label: string; value: UserRole }[] = [
  { label: 'Super Admin', value: 'admin' },
  { label: 'Publisher', value: 'publisher' },
  { label: 'Content Author', value: 'author' },
  { label: 'Operations Manager', value: 'admissions' },
]

// In-memory cache for dynamic role permissions from DB
let permissionsCache: Record<string, { doc: any; cachedAt: number }> = {}
const CACHE_TTL_MS = 30000 // 30 seconds TTL

export const clearPermissionsCache = () => {
  permissionsCache = {}
}

/**
 * Fetch dynamic permissions from the 'role-permissions' collection for a given role key.
 */
export const getDynamicRolePermissions = async (payload: any, roleKey: string): Promise<any | null> => {
  if (!payload || !roleKey) return null
  const normalizedKey = roleKey === 'editor' ? 'publisher' : roleKey

  const cached = permissionsCache[normalizedKey]
  const now = Date.now()
  if (cached && now - cached.cachedAt < CACHE_TTL_MS) {
    return cached.doc
  }

  try {
    const res = await payload.find({
      collection: 'role-permissions',
      where: {
        slug: {
          equals: normalizedKey,
        },
      },
      limit: 1,
      overrideAccess: true,
      pagination: false,
    })

    let doc = res?.docs?.[0] || null
    if (doc && doc.customPermissions && typeof doc.customPermissions === 'object') {
      doc = { ...doc.customPermissions, ...doc }
    }
    permissionsCache[normalizedKey] = { doc, cachedAt: now }
    return doc
  } catch {
    return null
  }
}

/**
 * Check if the user has one of the allowed roles.
 */
export const checkRole = (user: any, allowedRoles: UserRole[]): boolean => {
  if (!user) return false
  if (user.status === 'inactive') return false
  const userRole = user.role || (Array.isArray(user.roles) ? user.roles[0] : null) || 'admin'
  if (!userRole) return false

  const effectiveAllowed = [...allowedRoles]
  if (allowedRoles.includes('publisher') && !allowedRoles.includes('editor')) {
    effectiveAllowed.push('editor')
  }
  if (allowedRoles.includes('editor') && !allowedRoles.includes('publisher')) {
    effectiveAllowed.push('publisher')
  }

  return effectiveAllowed.includes(userRole as UserRole)
}

/**
 * 1. Super Admin Access Only
 */
export const isAdmin: Access = ({ req: { user } }) => {
  return checkRole(user, ['admin'])
}

/**
 * 2. Admin or Publisher Access
 */
export const isAdminOrPublisher: Access = async ({ req: { user, payload } }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms) {
    return Boolean(perms?.menus?.canManage || perms?.system?.canEditHeaderFooter)
  }
  return checkRole(user, ['admin', 'publisher'])
}
export const isAdminOrEditor = isAdminOrPublisher

/**
 * 3. Content Creators (Super Admin, Publisher, Content Author)
 */
export const isContentCreator: Access = async ({ req: { user, payload } }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms) {
    return Boolean(perms?.pages?.canCreate || perms?.news?.canCreate || perms?.galleries?.canCreate)
  }
  return checkRole(user, ['admin', 'publisher', 'author'])
}

/**
 * 4. Admissions Access (Super Admin or Admission Officer)
 */
export const isAdmissionsOrAdmin: Access = async ({ req: { user, payload } }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms) {
    return Boolean(perms?.admissions?.canView || perms?.admissions?.canManage)
  }
  return checkRole(user, ['admin', 'admissions'])
}

/**
 * Generic Content Creators / Viewers / Editors / Deleters
 * Supporting 'pages', 'news', 'galleries'
 */
export const canCreateContent = (type: 'pages' | 'news' | 'galleries'): Access => {
  return async ({ req: { user, payload } }) => {
    if (!user) return false
    if (checkRole(user, ['admin'])) return true

    const perms = await getDynamicRolePermissions(payload, user.role)
    if (perms && perms[type] !== undefined) {
      return Boolean(perms[type]?.canCreate)
    }

    return checkRole(user, ['admin', 'publisher', 'author'])
  }
}

export const canEditContent = (type: 'pages' | 'news' | 'galleries'): Access => {
  return async ({ req: { user, payload }, data }) => {
    if (!user) return false
    if (checkRole(user, ['admin'])) return true

    const perms = await getDynamicRolePermissions(payload, user.role)
    if (perms && perms[type] !== undefined) {
      // If evaluating publish access, check canPublish
      if (data?._status === 'published' && perms[type]?.canPublish === false) {
        return false
      }

      if (perms[type]?.canEditAny || perms[type]?.canPublish) return true
      if (perms[type]?.canEditOwn) {
        const where: Where = {
          createdBy: {
            equals: user.id,
          },
        }
        return where
      }
      return false
    }

    // Fallback defaults
    if (checkRole(user, ['admin', 'publisher'])) return true
    if (checkRole(user, ['author'])) {
      if (data?._status === 'published') return false
      const where: Where = {
        createdBy: {
          equals: user.id,
        },
      }
      return where
    }
    return false
  }
}

export const canReadContent = (type: 'pages' | 'news' | 'galleries'): Access => {
  return async ({ req: { user, payload } }) => {
    if (!user) {
      const where: Where = {
        _status: {
          equals: 'published',
        },
      }
      return where
    }
    if (checkRole(user, ['admin'])) return true

    const perms = await getDynamicRolePermissions(payload, user.role)
    if (perms && perms[type] !== undefined) {
      if (perms[type]?.canView) {
        if (perms[type]?.canEditAny) return true
        const where: Where = {
          or: [
            {
              _status: {
                equals: 'published',
              },
            },
            {
              createdBy: {
                equals: user.id,
              },
            },
          ],
        }
        return where
      }
      return false
    }

    // Fallback defaults
    if (checkRole(user, ['admin', 'publisher', 'admissions'])) return true
    if (checkRole(user, ['author'])) {
      const where: Where = {
        or: [
          {
            _status: {
              equals: 'published',
            },
          },
          {
            createdBy: {
              equals: user.id,
            },
          },
        ],
      }
      return where
    }
    return true
  }
}

export const canDeleteContent = (type: 'pages' | 'news' | 'galleries'): Access => {
  return async ({ req: { user, payload } }) => {
    if (!user) return false
    if (checkRole(user, ['admin'])) return true

    const perms = await getDynamicRolePermissions(payload, user.role)
    if (perms && perms[type] !== undefined) {
      return Boolean(perms[type]?.canDelete)
    }

    return checkRole(user, ['admin', 'publisher'])
  }
}

/**
 * Aliases for Pages
 */
export const canCreatePage: Access = canCreateContent('pages')
export const canEditPage: Access = canEditContent('pages')
export const canReadPage: Access = canReadContent('pages')
export const canDeletePage: Access = canDeleteContent('pages')

/**
 * Aliases for News
 */
export const canCreateNews: Access = canCreateContent('news')
export const canEditNews: Access = canEditContent('news')
export const canReadNews: Access = canReadContent('news')
export const canDeleteNews: Access = canDeleteContent('news')

/**
 * Aliases for Galleries
 */
export const canCreateGallery: Access = canCreateContent('galleries')
export const canEditGallery: Access = canEditContent('galleries')
export const canReadGallery: Access = canReadContent('galleries')
export const canDeleteGallery: Access = canDeleteContent('galleries')

/**
 * Enforce publish and edit/draft permission hook for collections with drafts
 */
export const enforcePublishPermission = async (
  type: 'pages' | 'news' | 'galleries' | 'menus' | 'header' | 'footer',
  data: any,
  originalDoc: any,
  req: any,
) => {
  if (!data || !req?.user) return
  if (checkRole(req.user, ['admin'])) return

  const perms = await getDynamicRolePermissions(req.payload, req.user.role)
  if (!perms) return

  // 1. If publishing live, check canPublish
  if (data._status === 'published' && originalDoc?._status !== 'published') {
    if (perms[type] !== undefined && perms[type]?.canPublish === false) {
      throw new Error(
        `Publish restricted: Your role does not have permission to publish ${type} directly. Please save as draft for approval.`,
      )
    }
  }

  // 2. If saving as draft, strictly check edit permission
  if (data._status === 'draft') {
    const isOwner =
      originalDoc?.createdBy &&
      (originalDoc.createdBy === req.user.id || originalDoc.createdBy?.id === req.user.id)
    let hasEdit = false

    if (type === 'pages' || type === 'news' || type === 'galleries') {
      hasEdit = Boolean(perms[type]?.canEditAny || (perms[type]?.canEditOwn && isOwner))
    } else if (type === 'menus') {
      hasEdit = Boolean(perms.menus?.canManage)
    } else if (type === 'header') {
      hasEdit = Boolean(perms.header?.canEdit)
    } else if (type === 'footer') {
      hasEdit = Boolean(perms.footer?.canEdit)
    }

    if (!hasEdit) {
      throw new Error(
        `Edit restricted: You do not have permission to edit or save drafts for ${type}.`,
      )
    }
  }
}

/**
 * Media Library Access
 */
export const canUploadMedia: Access = async ({ req: { user, payload } }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms && perms.media !== undefined) {
    return Boolean(perms.media?.canUpload)
  }
  return checkRole(user, ['admin', 'publisher', 'author'])
}

export const canDeleteMedia: Access = async ({ req: { user, payload } }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms && perms.media !== undefined) {
    return Boolean(perms.media?.canDelete)
  }
  return checkRole(user, ['admin', 'publisher'])
}

/**
 * Menu Groups Access
 */
export const canManageMenus: Access = async ({ req: { user, payload }, data }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms && perms.menus !== undefined) {
    if (data?._status === 'published' && perms.menus?.canPublish === false) {
      return false
    }
    return Boolean(perms.menus?.canManage || perms.menus?.canPublish)
  }
  if (data?._status === 'published' && checkRole(user, ['author'])) {
    return false
  }
  return checkRole(user, ['admin', 'publisher'])
}

export const canDeleteMenus: Access = async ({ req: { user, payload } }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms && perms.menus !== undefined) {
    return Boolean(perms.menus?.canDelete)
  }
  return checkRole(user, ['admin'])
}

/**
 * Admissions Access
 */
export const canManageAdmissions: Access = async ({ req: { user, payload } }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms && perms.admissions !== undefined) {
    return Boolean(perms.admissions?.canManage)
  }
  return checkRole(user, ['admin', 'admissions'])
}

/**
 * System & Globals Access
 */
export const canManageUsers: Access = async ({ req: { user, payload } }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms && perms.system !== undefined) {
    return Boolean(perms.system?.canManageUsers)
  }
  return checkRole(user, ['admin'])
}

export const canEditSiteSettings: Access = async ({ req: { user, payload } }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms && perms.system !== undefined) {
    return Boolean(perms.system?.canEditSiteSettings)
  }
  return checkRole(user, ['admin'])
}

export const canEditSeoSettings: Access = async ({ req: { user, payload } }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms && perms.system !== undefined) {
    return Boolean(perms.system?.canEditSiteSettings)
  }
  return checkRole(user, ['admin'])
}

export const canEditEmailSettings: Access = async ({ req: { user, payload } }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms && perms.system !== undefined) {
    return Boolean(perms.system?.canEditEmailSettings)
  }
  return checkRole(user, ['admin'])
}

export const canEditHeaderFooter: Access = async ({ req: { user, payload } }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms && perms.system !== undefined) {
    return Boolean(perms.system?.canEditHeaderFooter)
  }
  return checkRole(user, ['admin', 'publisher'])
}

export const canViewHeaderSync = (user: any): boolean => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true
  const cached = permissionsCache[user.role]
  if (cached?.doc?.header?.canView !== undefined) {
    return Boolean(cached.doc.header.canView)
  }
  return checkRole(user, ['admin', 'publisher'])
}

export const canViewHeader: Access = async ({ req: { user, payload } }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms && perms.header !== undefined) {
    return Boolean(perms.header?.canView)
  }
  return checkRole(user, ['admin', 'publisher'])
}

export const canEditHeader: Access = async ({ req: { user, payload }, data }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms && perms.header !== undefined) {
    if (data?._status === 'published' && perms.header?.canPublish === false) {
      return false
    }
    return Boolean(perms.header?.canEdit || perms.header?.canPublish)
  }
  if (data?._status === 'published' && checkRole(user, ['author'])) {
    return false
  }
  if (perms && perms.system?.canEditHeaderFooter !== undefined) {
    return Boolean(perms.system.canEditHeaderFooter)
  }
  return checkRole(user, ['admin', 'publisher'])
}

export const canViewFooterSync = (user: any): boolean => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true
  const cached = permissionsCache[user.role]
  if (cached?.doc?.footer?.canView !== undefined) {
    return Boolean(cached.doc.footer.canView)
  }
  return checkRole(user, ['admin', 'publisher'])
}

export const canViewFooter: Access = async ({ req: { user, payload } }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms && perms.footer !== undefined) {
    return Boolean(perms.footer?.canView)
  }
  return checkRole(user, ['admin', 'publisher'])
}

export const canEditFooter: Access = async ({ req: { user, payload }, data }) => {
  if (!user) return false
  if (checkRole(user, ['admin'])) return true

  const perms = await getDynamicRolePermissions(payload, user.role)
  if (perms && perms.footer !== undefined) {
    if (data?._status === 'published' && perms.footer?.canPublish === false) {
      return false
    }
    return Boolean(perms.footer?.canEdit || perms.footer?.canPublish)
  }
  if (data?._status === 'published' && checkRole(user, ['author'])) {
    return false
  }
  if (perms && perms.system?.canEditHeaderFooter !== undefined) {
    return Boolean(perms.system.canEditHeaderFooter)
  }
  return checkRole(user, ['admin', 'publisher'])
}

/**
 * Field Access: Only Super Admin can change user roles and statuses
 */
export const isAdminFieldLevel: FieldAccess = ({ req: { user } }) => {
  return checkRole(user, ['admin'])
}


/**
 * Dynamic Access Control Helper for ANY collection, group, or global added in the future.
 * Usage in collection/global access:
 *   read: hasPermission('my_new_collection', 'canView')
 *   create: hasPermission('my_new_collection', 'canCreate')
 *   update: hasPermission('my_new_collection', 'canEditAny')
 *   delete: hasPermission('my_new_collection', 'canDelete')
 */
export const hasPermission = (
  moduleSlug: string,
  permKey: 'canView' | 'canCreate' | 'canEditAny' | 'canEditOwn' | 'canEdit' | 'canDelete' | 'canPublish' | 'canManage' = 'canView'
): Access => {
  return async ({ req: { user, payload } }) => {
    if (!user) return false
    if (checkRole(user, ['admin'])) return true

    const perms = await getDynamicRolePermissions(payload, user.role)
    if (!perms) return false

    const modulePerms = perms[moduleSlug] || perms?.customPermissions?.[moduleSlug]
    if (!modulePerms) return false

    if (permKey === 'canEditAny') {
      return Boolean(modulePerms.canEditAny || modulePerms.canEdit)
    }

    return Boolean(modulePerms[permKey])
  }
}

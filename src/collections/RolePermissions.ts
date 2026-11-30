import type { CollectionConfig } from 'payload'
import { isAdmin, checkRole, clearPermissionsCache } from '../access/roles'

export const RolePermissions: CollectionConfig = {
  slug: 'role-permissions',
  labels: {
    singular: 'Role & Permission',
    plural: 'Roles & Permissions',
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'description', 'updatedAt'],
    description: 'Configure granular permission checkboxes for each role. Only Super Admin has access.',
    hidden: true,
    components: {
      views: {
        list: {
          Component: '@/components/admin/RolesPermissionsView#RolesPermissionsView',
        },
      },
    },
  },
  access: {
    create: () => false,
    read: isAdmin,
    update: isAdmin,
    delete: () => false,
  },
  hooks: {
    afterChange: [
      () => {
        clearPermissionsCache()
      },
    ],
    afterDelete: [
      () => {
        clearPermissionsCache()
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          label: 'Role Display Name',
          admin: {
            width: '50%',
            placeholder: 'e.g. Publisher, Content Author, Admission Officer',
          },
        },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          label: 'Role Key / Slug',
          admin: {
            width: '50%',
            placeholder: 'e.g. publisher, author, admissions',
            description: 'Internal key corresponding to user role value.',
          },
        },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Role Description & Scope',
      admin: {
        placeholder: 'Describe the responsibilities and permission scope for this role...',
      },
    },
    {
      type: 'tabs',
      tabs: [
        // Tab 1: Pages & Content
        {
          label: 'Pages & Content',
          fields: [
            {
              type: 'group',
              name: 'pages',
              label: '📄 Pages Permissions',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'canView', type: 'checkbox', label: 'View Pages in Admin', defaultValue: true, admin: { width: '50%' } },
                    { name: 'canCreate', type: 'checkbox', label: 'Create New Pages', defaultValue: true, admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'canEditAny', type: 'checkbox', label: 'Edit ANY Page (Global)', defaultValue: true, admin: { width: '50%' } },
                    { name: 'canEditOwn', type: 'checkbox', label: 'Edit ONLY Own Pages (Created by self)', defaultValue: false, admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'canDelete', type: 'checkbox', label: 'Delete Pages', defaultValue: true, admin: { width: '50%' } },
                    { name: 'canPublish', type: 'checkbox', label: 'Publish / Unpublish Pages', defaultValue: true, admin: { width: '50%' } },
                  ],
                },
              ],
            },
            {
              type: 'group',
              name: 'news',
              label: '📰 News & Events Permissions',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'canView', type: 'checkbox', label: 'View News Articles', defaultValue: true, admin: { width: '50%' } },
                    { name: 'canCreate', type: 'checkbox', label: 'Create News Articles', defaultValue: true, admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'canEditAny', type: 'checkbox', label: 'Edit ANY News Article', defaultValue: true, admin: { width: '50%' } },
                    { name: 'canEditOwn', type: 'checkbox', label: 'Edit ONLY Own News (Created by self)', defaultValue: false, admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'canDelete', type: 'checkbox', label: 'Delete News Articles', defaultValue: true, admin: { width: '50%' } },
                    { name: 'canPublish', type: 'checkbox', label: 'Publish / Unpublish News', defaultValue: true, admin: { width: '50%' } },
                  ],
                },
              ],
            },
            {
              type: 'group',
              name: 'galleries',
              label: '🖼️ Gallery Albums Permissions',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'canView', type: 'checkbox', label: 'View Gallery Albums', defaultValue: true, admin: { width: '50%' } },
                    { name: 'canCreate', type: 'checkbox', label: 'Create Gallery Albums', defaultValue: true, admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'canEditAny', type: 'checkbox', label: 'Edit ANY Gallery Album', defaultValue: true, admin: { width: '50%' } },
                    { name: 'canEditOwn', type: 'checkbox', label: 'Edit ONLY Own Albums (Created by self)', defaultValue: false, admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'canDelete', type: 'checkbox', label: 'Delete Gallery Albums', defaultValue: true, admin: { width: '50%' } },
                    { name: 'canPublish', type: 'checkbox', label: 'Publish / Unpublish Gallery Albums', defaultValue: true, admin: { width: '50%' } },
                  ],
                },
              ],
            },
          ],
        },

        // Tab 2: Media & Menus
        {
          label: 'Media & Menus',
          fields: [
            {
              type: 'group',
              name: 'media',
              label: '📁 Media Library Permissions',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'canView', type: 'checkbox', label: 'Access Media Library', defaultValue: true, admin: { width: '33.33%' } },
                    { name: 'canUpload', type: 'checkbox', label: 'Upload New Media Assets', defaultValue: true, admin: { width: '33.33%' } },
                    { name: 'canDelete', type: 'checkbox', label: 'Delete Media Assets', defaultValue: true, admin: { width: '33.33%' } },
                  ],
                },
              ],
            },
            {
              type: 'group',
              name: 'menus',
              label: '📂 Menu Groups & Navigation Permissions',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'canView', type: 'checkbox', label: 'View Menu Groups in Admin', defaultValue: true, admin: { width: '25%' } },
                    { name: 'canManage', type: 'checkbox', label: 'Create & Update Navigation Menus', defaultValue: true, admin: { width: '25%' } },
                    { name: 'canDelete', type: 'checkbox', label: 'Delete Menu Groups', defaultValue: false, admin: { width: '25%' } },
                    { name: 'canPublish', type: 'checkbox', label: 'Publish / Unpublish Menu Groups', defaultValue: true, admin: { width: '25%' } },
                  ],
                },
              ],
            },
            {
              type: 'group',
              name: 'header',
              label: '🔝 Header Navigation Global Permissions',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'canView', type: 'checkbox', label: 'View Header in Admin', defaultValue: true, admin: { width: '33.33%' } },
                    { name: 'canEdit', type: 'checkbox', label: 'Edit Header Configuration', defaultValue: true, admin: { width: '33.33%' } },
                    { name: 'canPublish', type: 'checkbox', label: 'Publish / Unpublish Header', defaultValue: true, admin: { width: '33.33%' } },
                  ],
                },
              ],
            },
            {
              type: 'group',
              name: 'footer',
              label: '🔻 Footer Global Permissions',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'canView', type: 'checkbox', label: 'View Footer in Admin', defaultValue: true, admin: { width: '33.33%' } },
                    { name: 'canEdit', type: 'checkbox', label: 'Edit Footer Configuration', defaultValue: true, admin: { width: '33.33%' } },
                    { name: 'canPublish', type: 'checkbox', label: 'Publish / Unpublish Footer', defaultValue: true, admin: { width: '33.33%' } },
                  ],
                },
              ],
            },
          ],
        },

        // Tab 3: Admissions
        {
          label: 'Admissions & Enquiries',
          fields: [
            {
              type: 'group',
              name: 'admissions',
              label: '🎓 Admission Enquiries Permissions',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'canView', type: 'checkbox', label: 'View Student Admission Enquiries', defaultValue: false, admin: { width: '33.33%' } },
                    { name: 'canManage', type: 'checkbox', label: 'Process & Update Enquiry Records', defaultValue: false, admin: { width: '33.33%' } },
                    { name: 'canDelete', type: 'checkbox', label: 'Delete Enquiry Records', defaultValue: false, admin: { width: '33.33%' } },
                  ],
                },
              ],
            },
          ],
        },

        // Tab 4: System & Settings
        {
          label: 'System & Settings',
          fields: [
            {
              type: 'group',
              name: 'system',
              label: '⚙️ System Administration Permissions',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'canManageUsers', type: 'checkbox', label: 'Manage Staff Users (Create, Edit, Deactivate, Delete)', defaultValue: false, admin: { width: '50%' } },
                    { name: 'canEditRoles', type: 'checkbox', label: 'Manage Roles & Permissions Collection', defaultValue: false, admin: { width: '50%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'canEditSiteSettings', type: 'checkbox', label: 'Edit Global Site Settings', defaultValue: false, admin: { width: '33.33%' } },
                    { name: 'canEditEmailSettings', type: 'checkbox', label: 'Edit Global Email Settings', defaultValue: false, admin: { width: '33.33%' } },
                    { name: 'canEditHeaderFooter', type: 'checkbox', label: 'Edit Global Header & Footer', defaultValue: true, admin: { width: '33.33%' } },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'customPermissions',
      type: 'json',
      label: 'Dynamic Collections & Globals Permissions',
      admin: {
        description: 'Auto-saved dynamic permissions for newly created collections, groups, and globals.',
      },
    },
  ],
}


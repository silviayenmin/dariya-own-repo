import type { CollectionConfig } from 'payload'
import { revalidateLayout } from '../utils/revalidate'
import { canManageMenus, canDeleteMenus, checkRole, enforcePublishPermission } from '../access/roles'
import { createdByField, createdByCardField } from '../fields/createdBy'
import { createAutoSlugHook } from '../utils/slugify'

export const MenuGroups: CollectionConfig = {
  slug: 'menu-groups',
  lockDocuments: false,
  labels: {
    singular: 'Menu Group',
    plural: 'Menu Groups',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'createdBy', 'updatedAt'],
    description: 'Manage menu groups (e.g. Header, Footer, Sidebar) containing multiple menus and links.',
    group: 'Globals',
    hidden: ({ user }) => !checkRole(user, ['admin', 'publisher']),
  },
  access: {
    read: () => true,
    create: canManageMenus,
    update: canManageMenus,
    delete: canDeleteMenus,
  },
  versions: {
    drafts: true,
  },
  hooks: {
    beforeValidate: [createAutoSlugHook(false)],
    beforeChange: [
      async ({ data, req, originalDoc }) => {
        if (!data) return data
        await enforcePublishPermission('menus', data, originalDoc, req)
        return data
      },
    ],
    afterChange: [
      () => {
        revalidateLayout()
      },
    ],
    afterDelete: [
      () => {
        revalidateLayout()
      },
    ],
  },
  fields: [
    createdByField,
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Group Name / Title',
      admin: {
        description: 'e.g. "Header Navigation", "Footer Links", "Sidebar Menu"',
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      label: 'Group Identifier / Slug',
      admin: {
        position: 'sidebar',
        placeholder: 'e.g. header, footer, sidebar',
        description: 'Auto-generated from Group Name / Title (editable)',
        components: {
          Field: '/components/admin/AutoSlugField#AutoSlugField',
        },
      },
    },
    createdByCardField,
    {
      name: 'description',
      type: 'textarea',
      label: 'Description / Purpose (Optional)',
      admin: {
        description: 'Brief note on where this menu group is used across the site.',
      },
    },
    {
      name: 'menus',
      type: 'array',
      label: 'Menus & Link Lists inside this Group',
      labels: {
        singular: 'Menu / Section',
        plural: 'Menus / Sections',
      },
      minRows: 1,
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Menu / Section Title (Optional)',
          admin: {
            description: 'e.g. "Main Navigation", "Quick Links", "Explore", "Company", "Legal"',
          },
        },
        {
          name: 'menuKey',
          type: 'text',
          label: 'Menu Key / Identifier (Optional)',
          admin: {
            description: 'Optional identifier like "main-nav", "col-1", "col-2"',
          },
        },
        {
          name: 'items',
          type: 'array',
          label: 'Menu Items / Links',
          labels: {
            singular: 'Link Item',
            plural: 'Link Items',
          },
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
              label: 'Link Label (e.g. Home, About Us, Services, Contact)',
            },
            {
              name: 'linkType',
              type: 'radio',
              label: 'Link Type',
              defaultValue: 'page',
              options: [
                { label: 'Link to CMS Page', value: 'page' },
                { label: 'Custom URL / Anchor (e.g. /contact, https://...)', value: 'custom' },
                { label: 'Dropdown Menu Header Only (No Direct Link)', value: 'none' },
              ],
              admin: {
                description: 'Select "Dropdown Menu Header Only" if this item only opens a submenu list.',
              },
            },
            {
              name: 'page',
              type: 'relationship',
              relationTo: 'pages',
              label: 'Select CMS Page (Optional if item has submenu)',
              admin: {
                condition: (_, siblingData) => siblingData?.linkType === 'page',
                description: 'Choose a landing page or leave empty if using submenus.',
              },
            },
            {
              name: 'customUrl',
              type: 'text',
              label: 'Custom URL / Path',
              defaultValue: '/',
              admin: {
                condition: (_, siblingData) => siblingData?.linkType === 'custom',
              },
            },
            {
              name: 'openInNewTab',
              type: 'checkbox',
              label: 'Open in new tab?',
              defaultValue: false,
            },
            {
              name: 'hasSubmenu',
              type: 'checkbox',
              label: 'Has Submenu Dropdown?',
              defaultValue: false,
            },
            {
              name: 'submenuItems',
              type: 'array',
              label: 'Submenu Items',
              labels: {
                singular: 'Submenu Item',
                plural: 'Submenu Items',
              },
              admin: {
                condition: (_, siblingData) => Boolean(siblingData?.hasSubmenu),
              },
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  required: true,
                  label: 'Submenu Label',
                },
                {
                  name: 'linkType',
                  type: 'radio',
                  label: 'Link Type',
                  defaultValue: 'page',
                  options: [
                    { label: 'Link to CMS Page', value: 'page' },
                    { label: 'Custom URL / Anchor', value: 'custom' },
                  ],
                },
                {
                  name: 'page',
                  type: 'relationship',
                  relationTo: 'pages',
                  label: 'Select CMS Page',
                  admin: {
                    condition: (_, siblingData) => siblingData?.linkType === 'page',
                  },
                },
                {
                  name: 'customUrl',
                  type: 'text',
                  label: 'Custom URL',
                  defaultValue: '/',
                  admin: {
                    condition: (_, siblingData) => siblingData?.linkType === 'custom',
                  },
                },
                {
                  name: 'openInNewTab',
                  type: 'checkbox',
                  label: 'Open in new tab?',
                  defaultValue: false,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}

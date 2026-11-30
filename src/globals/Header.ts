import type { GlobalConfig } from 'payload'
import { createButtonField } from '../fields/buttonField'
import { colorField } from '../fields/colorField'
import { revalidateLayout } from '../utils/revalidate'
import { canEditHeader, canViewHeaderSync, enforcePublishPermission } from '../access/roles'

export const Header: GlobalConfig = {
  slug: 'header',
  lockDocuments: false,
  label: 'Header',
  admin: {
    hidden: ({ user }) => !canViewHeaderSync(user),
  },
  access: {
    read: () => true,
    update: canEditHeader,
  },
  versions: {
    drafts: true,
  },
  hooks: {
    beforeChange: [
      async ({ data, req, originalDoc }) => {
        if (!data) return data
        await enforcePublishPermission('header', data, originalDoc, req)
        return data
      },
    ],
    afterChange: [
      () => {
        revalidateLayout()
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'quickLinksMenuGroup',
              type: 'relationship',
              relationTo: 'menu-groups',
              label: 'Top Quick Links Menu Group (Optional)',
              admin: {
                description: 'Select a Menu Group (e.g. "Quick Navigation", "Top Bar Links"). If selected, its links will be used for the top utility bar.',
              },
            },
            {
              name: 'quickLinks',
              type: 'array',
              label: 'Header Quick Navigations (Top Utility Links)',
              admin: {
                description: 'Manage the top-tier utility links displayed in the top bar.',
              },
              defaultValue: [
                { label: 'Documentation', linkType: 'custom', url: '/docs', openInNewTab: false },
                { label: 'Support', linkType: 'custom', url: '/support', openInNewTab: false },
                { label: 'Contact', linkType: 'custom', url: '/contact', openInNewTab: false },
              ],
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      label: 'Link Label',
                      required: true,
                      admin: { width: '50%', placeholder: 'e.g. Documentation, Support' },
                    },
                    {
                      name: 'linkType',
                      type: 'radio',
                      enumName: 'quick_link_type',
                      label: 'Link Target Type',
                      defaultValue: 'page',
                      options: [
                        { label: 'Select CMS Page', value: 'page' },
                        { label: 'Custom URL / Anchor', value: 'custom' },
                      ],
                      admin: {
                        width: '50%',
                        layout: 'horizontal',
                      },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'page',
                      type: 'relationship',
                      relationTo: 'pages',
                      label: 'Select CMS Page',
                      admin: {
                        width: '75%',
                        condition: (_, siblingData) => siblingData?.linkType === 'page',
                      },
                    },
                    {
                      name: 'url',
                      type: 'text',
                      label: 'Custom URL / Section Anchor',
                      defaultValue: '/',
                      admin: {
                        width: '75%',
                        condition: (_, siblingData) => siblingData?.linkType === 'custom',
                        placeholder: 'e.g. /docs, #features, https://...',
                      },
                    },
                    {
                      name: 'openInNewTab',
                      type: 'checkbox',
                      label: 'Open in new tab?',
                      defaultValue: false,
                      admin: {
                        width: '25%',
                        style: {
                          alignSelf: 'center',
                          marginTop: '22px',
                        },
                      },
                    },
                  ],
                },
              ],
            },
            {
              name: 'menuGroup',
              type: 'relationship',
              relationTo: 'menu-groups',
              label: 'Main Navigation Menu Group',
              admin: {
                description: 'Select the Menu Group to display in the header navbar (defaults to "Header" group if empty).',
              },
            },
            createButtonField({
              name: 'ctaButton',
              label: 'Header Action / CTA Button',
              defaultText: 'Contact',
              defaultUrl: '/contact',
              defaultLinkType: 'custom',
            }),
          ],
        },
        {
          label: 'Design & Media',
          fields: [
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
              label: 'Custom Header Logo (Optional - defaults to Site Settings Logo)',
            },
            {
              name: 'headerVariant',
              type: 'select',
              label: 'Header Variant Style',
              enumName: 'header_variants_style',
              defaultValue: 'sticky',
              options: [
                { label: 'Default Header', value: 'default' },
                { label: 'Transparent Header', value: 'transparent' },
                { label: 'Sticky Header', value: 'sticky' },
                { label: 'Minimal Header', value: 'minimal' },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'stickyHeader', type: 'checkbox', label: 'Enable Sticky Header on Scroll', defaultValue: true, admin: { width: '50%' } },
                { name: 'transparentHeader', type: 'checkbox', label: 'Transparent Background on Hero Overlay', defaultValue: false, admin: { width: '50%' } },
              ],
            },
            colorField({
              name: 'navBackgroundColor',
              label: 'Header Background Color',
              defaultValue: '#FFFFFF',
            }),
          ],
        },
        {
          label: 'Search Settings',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'enableSearch',
                  type: 'checkbox',
                  label: 'Enable Search Button in Header',
                  defaultValue: true,
                  admin: { width: '50%' },
                },
                {
                  name: 'searchPlaceholder',
                  type: 'text',
                  label: 'Search Input Placeholder Text',
                  defaultValue: 'Search pages, resources, documentation...',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'searchSuggestions',
              type: 'array',
              label: 'Popular Destinations & Search Suggestions',
              admin: {
                description: 'Manage quick destination links shown inside the search modal popup.',
              },
              defaultValue: [
                { category: 'Explore', label: 'About Dariya Platform', url: '/about-us' },
                { category: 'Solutions', label: 'Platform Solutions & Features', url: '/solutions' },
                { category: 'Contact', label: 'Get in Touch with Team', url: '/contact' },
              ],
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'category',
                      type: 'text',
                      label: 'Badge / Category (e.g. Explore)',
                      required: true,
                      admin: { width: '30%' },
                    },
                    {
                      name: 'label',
                      type: 'text',
                      label: 'Search Destination Title',
                      required: true,
                      admin: { width: '40%' },
                    },
                    {
                      name: 'url',
                      type: 'text',
                      label: 'Target URL / Anchor',
                      required: true,
                      admin: { width: '30%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}

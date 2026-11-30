import type { GlobalConfig } from 'payload'
import { createButtonField } from '../fields/buttonField'
import { colorField } from '../fields/colorField'
import { revalidateLayout } from '../utils/revalidate'
import { canEditFooter, canViewFooterSync, enforcePublishPermission } from '../access/roles'

export const Footer: GlobalConfig = {
  slug: 'footer',
  lockDocuments: false,
  label: 'Footer',
  admin: {
    hidden: ({ user }) => !canViewFooterSync(user),
  },
  access: {
    read: () => true,
    update: canEditFooter,
  },
  versions: {
    drafts: true,
  },
  hooks: {
    beforeChange: [
      async ({ data, req, originalDoc }) => {
        if (!data) return data
        await enforcePublishPermission('footer', data, originalDoc, req)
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
        // Tab 1: Content & Newsletter
        {
          label: 'Content & Banner',
          fields: [
            {
              name: 'heading',
              type: 'textarea',
              label: 'Footer Main Heading',
              defaultValue:
                'The profit & reconciliation command centre for Indian restaurants. Your true management P&L',
              required: true,
            },
            {
              name: 'subheading',
              type: 'text',
              label: 'Footer Subheading',
              defaultValue: '— whenever you want to look.',
            },
            {
              name: 'newsletter',
              type: 'group',
              label: 'Newsletter & Lead Capture',
              fields: [
                {
                  name: 'placeholder',
                  type: 'text',
                  label: 'Input Placeholder',
                  defaultValue: 'Enter your work email',
                },
                {
                  name: 'buttonText',
                  type: 'text',
                  label: 'Button Label',
                  defaultValue: 'Get Started',
                },
                {
                  name: 'consentText',
                  type: 'text',
                  label: 'Consent Checkbox Text',
                  defaultValue: 'By continuing, you agree to our Privacy Policy.',
                },
                {
                  name: 'privacyUrl',
                  type: 'text',
                  label: 'Privacy Policy URL',
                  defaultValue: '/privacy-policy',
                },
              ],
            },
            {
              name: 'menuGroup',
              type: 'relationship',
              relationTo: 'menu-groups',
              label: 'Footer Navigation Menu Group',
              admin: {
                description:
                  'Select the Menu Group to display in the footer columns (e.g. Product, Solutions, Resources).',
              },
            },
          ],
        },

        // Tab 2: Contact Information
        {
          label: 'Contact Info',
          fields: [
            {
              name: 'contactInfo',
              type: 'group',
              label: 'Get in Touch Details',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'Section Title',
                  defaultValue: 'Get in Touch',
                },
                {
                  name: 'email',
                  type: 'text',
                  label: 'General / Support Email',
                  defaultValue: 'darya@yourbrand.com',
                },
                {
                  name: 'salesEmail',
                  type: 'text',
                  label: 'Sales Email',
                  defaultValue: 'daryaos@outlook.com',
                },
              ],
            },
          ],
        },

        // Tab 3: Social Media
        {
          label: 'Social Media',
          fields: [
            {
              name: 'socialLinks',
              type: 'group',
              label: 'Social Media Channels',
              fields: [
                {
                  name: 'instagram',
                  type: 'text',
                  label: 'Instagram URL',
                  defaultValue: 'https://instagram.com',
                },
                {
                  name: 'youtube',
                  type: 'text',
                  label: 'YouTube URL',
                  defaultValue: 'https://youtube.com',
                },
                {
                  name: 'facebook',
                  type: 'text',
                  label: 'Facebook URL',
                  defaultValue: 'https://facebook.com',
                },
                {
                  name: 'whatsapp',
                  type: 'text',
                  label: 'WhatsApp URL / Number',
                  defaultValue: 'https://whatsapp.com',
                },
              ],
            },
          ],
        },

        // Tab 4: Design, Illustration & Legal
        {
          label: 'Design & Legal',
          fields: [
            {
              name: 'illustration',
              type: 'upload',
              relationTo: 'media',
              label: 'Custom Street Scene Illustration (Optional - defaults to code asset)',
            },
            colorField({
              name: 'backgroundColor',
              label: 'Card Background Color',
              defaultValue: '#FEF9F0',
            }),
            {
              name: 'copyright',
              type: 'text',
              label: 'Copyright Text',
              defaultValue: '© 2026 darya. All rights reserved.',
            },
            {
              name: 'termsUrl',
              type: 'text',
              label: 'Terms of Service URL',
              defaultValue: '/terms',
            },
            {
              name: 'privacyUrl',
              type: 'text',
              label: 'Privacy Policy URL',
              defaultValue: '/privacy-policy',
            },
            {
              name: 'cookiePolicyUrl',
              type: 'text',
              label: 'Cookie Policy URL',
              defaultValue: '/cookie-policy',
            },
          ],
        },
      ],
    },
  ],
}

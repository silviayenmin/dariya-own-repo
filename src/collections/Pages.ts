import type { CollectionConfig } from 'payload'
import { revalidatePage } from '../utils/revalidate'
import { createAutoSlugHook } from '../utils/slugify'
import { canCreatePage, canReadPage, canEditPage, canDeletePage, checkRole, enforcePublishPermission } from '../access/roles'
import { createdByField, createdByCardField } from '../fields/createdBy'
import { colorField } from '../fields/colorField'
import { HeroBlock } from '../blocks/HeroBlock'
import { ComparisonBlock } from '../blocks/ComparisonBlock'
import { WhyMarginsVanishBlock } from '../blocks/WhyMarginsVanishBlock'

export const Pages: CollectionConfig = {
  slug: 'pages',
  lockDocuments: false,
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'createdBy', 'actions'],
    pagination: {
      defaultLimit: 10,
    },
    hidden: ({ user }) => checkRole(user, ['admissions']),
    preview: (doc) => {
      const slug = typeof doc?.slug === 'string' ? doc.slug : ''
      return slug === 'home' ? '/?preview=true' : `/${slug}?preview=true`
    },
    components: {
      beforeListTable: ['@/components/admin/CollectionListFilterPills#CollectionListFilterPills'],
      edit: {
        PreviewButton: '/components/admin/CustomPreviewButton#CustomPreviewButton',
      },
    },
  },
  access: {
    create: canCreatePage,
    read: canReadPage,
    update: canEditPage,
    delete: canDeletePage,
  },
  versions: {
    drafts: true,
  },
  hooks: {
    beforeValidate: [createAutoSlugHook(true)],
    beforeChange: [
      async ({ data, req, originalDoc }) => {
        if (!data) return data

        await enforcePublishPermission('pages', data, originalDoc, req)

        let rawSlug = data.slug || originalDoc?.slug || ''
        if (!rawSlug && data.title) {
          rawSlug = data.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '')
        }

        // Clean raw slug
        let cleanSlug = rawSlug.trim().replace(/^\/+|\/+$/g, '')

        // If parent page is selected, auto-prepend parent slug if not already prepended
        const parentId =
          typeof data.parent === 'object' && data.parent !== null
            ? data.parent?.id || (data.parent as any)?.value
            : data.parent

        if (parentId && req?.payload) {
          try {
            const parentDoc = await req.payload.findByID({
              collection: 'pages',
              id: String(parentId),
              depth: 0,
            })

            if (parentDoc?.slug) {
              const cleanParentSlug = parentDoc.slug.trim().replace(/^\/+|\/+$/g, '')
              if (cleanParentSlug && cleanParentSlug !== 'home') {
                if (!cleanSlug.startsWith(`${cleanParentSlug}/`)) {
                  const subPart = cleanSlug.replace(new RegExp(`^${cleanParentSlug}/?`), '')
                  cleanSlug = `${cleanParentSlug}/${subPart || cleanSlug}`
                }
              }
            }
          } catch (err) {
            console.warn('Could not resolve parent page slug in beforeChange hook:', err)
          }
        }

        data.slug = cleanSlug
        return data
      },
    ],
    afterChange: [
      ({ doc }) => {
        revalidatePage(doc?.slug)
      },
    ],
    afterDelete: [
      ({ doc }) => {
        revalidatePage(doc?.slug)
      },
    ],
  },
  fields: [
    createdByField,
    {
      name: 'slug',
      type: 'text',
      required: true,
      label: 'URL Slug / Path',
      index: true,
      admin: {
        position: 'sidebar',
        placeholder: 'e.g. home, about-us, services',
        description:
          'Auto-generated from Page Title (editable). If Parent Page is selected below, parent prefix is automatically prepended.',
        custom: {
          allowSlashes: true,
        },
        components: {
          Field: '/components/admin/AutoSlugField#AutoSlugField',
          Cell: '@/components/admin/SlugCell#SlugCell',
        },
      },
    },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'pages',
      label: 'Parent Page (Optional)',
      admin: {
        position: 'sidebar',
        description: 'Select parent page if this is a subpage (e.g. "Services" for "web-development"). The URL slug will automatically prepend the parent slug.',
      },
    },
    createdByCardField,
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Page Content',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              label: 'Page Title',
              index: true,
              admin: {
                placeholder: 'e.g. Home, About Us, Services, Contact',
                components: {
                  Cell: '@/components/admin/PageTitleCell#PageTitleCell',
                },
              },
            },
            {
              name: 'layout',
              type: 'blocks',
              label: 'Page Layout Sections (Blocks)',
              blocks: [HeroBlock, ComparisonBlock, WhyMarginsVanishBlock],
              admin: {
                initCollapsed: false,
                description: 'Build your page visually by adding sections (e.g. Hero Section).',
              },
            },
            {
              name: 'summary',
              type: 'textarea',
              label: 'Page Summary / Excerpt (Optional)',
              admin: {
                rows: 2,
                placeholder: 'Brief summary or subtitle describing this page...',
              },
            },
            {
              name: 'content',
              type: 'richText',
              label: 'Page Body Content (Optional fallback)',
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            {
              name: 'seo',
              type: 'group',
              label: 'SEO / Meta Settings',
              fields: [
                {
                  name: 'seoPreview',
                  type: 'ui',
                  admin: {
                    components: {
                      Field: '@/components/admin/PageSeoPreviewField#PageSeoPreviewField',
                    },
                  },
                },
                {
                  name: 'enableCustomSeo',
                  type: 'checkbox',
                  label: 'Enable Custom SEO for this Page',
                  defaultValue: false,
                  admin: {
                    description:
                      'When unchecked, this page automatically inherits default SEO and branding from Site Settings. Check to override.',
                  },
                },
                {
                  name: 'metaTitle',
                  type: 'text',
                  label: 'Meta Title',
                  admin: {
                    placeholder: 'e.g. About Us | Dariya',
                    description: 'Custom title for Google search & browser tabs (Recommended: 50-60 characters)',
                  },
                },
                {
                  name: 'metaDescription',
                  type: 'textarea',
                  label: 'Meta Description',
                  admin: {
                    rows: 3,
                    placeholder: 'e.g. Discover Dariya - High-performance digital experience platform...',
                    description: 'Page summary for search engines (Recommended: 150-160 characters)',
                  },
                },
                {
                  name: 'metaKeywords',
                  type: 'text',
                  label: 'Meta Keywords',
                  admin: {
                    placeholder: 'e.g. dariya, digital platform, cloud services',
                    description: 'Comma-separated SEO keywords',
                  },
                },
                {
                  name: 'metaImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Social Share / OG Image (Optional)',
                  admin: {
                    description: 'Preview image for WhatsApp, Facebook, LinkedIn, Twitter shares',
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'Page Settings',
          fields: [
            {
              name: 'headerVariant',
              type: 'radio',
              label: 'Header Navbar Style',
              defaultValue: 'solid',
              options: [
                { label: 'Solid White (Standard)', value: 'solid' },
                { label: 'Transparent (Overlay on Hero)', value: 'transparent' },
                { label: 'Hide Header', value: 'hidden' },
              ],
              admin: {
                layout: 'vertical',
              },
            },
            colorField({
              name: 'backgroundColor',
              label: 'Page Background Color',
              defaultValue: '#FFFFFF',
              admin: {
                description: 'Default: #FFFFFF (Pure White)',
              },
            }),
            {
              name: 'backgroundImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Page Background Image (Optional)',
              admin: {
                description: 'Optional full-page background wallpaper',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'actions',
      type: 'ui',
      label: 'Actions',
      admin: {
        position: 'sidebar',
        components: {
          Cell: '@/components/admin/DocumentRowActionsCell#DocumentRowActionsCell',
        },
        disableListColumn: false,
      },
    },
  ],
}

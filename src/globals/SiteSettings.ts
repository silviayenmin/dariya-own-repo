import type { Field, GlobalConfig } from 'payload'
import { colorField } from '../fields/colorField'
import { revalidateLayout } from '../utils/revalidate'
import { canEditSiteSettings, checkRole } from '../access/roles'

/**
 * Helper to generate responsive typography fields for headings & body
 */
const createTypographyElementGroup = (
  name: string,
  label: string,
  defaults: {
    desktop: string
    tablet: string
    mobile: string
    weight: string
    lineHeight?: string
    letterSpacing?: string
  },
): Field => ({
  name,
  type: 'group',
  label,
  admin: {
    hideGutter: true,
    style: {
      marginBottom: '6px',
      paddingBottom: '0px',
    },
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'fontSizeDesktop',
          type: 'text',
          label: 'Desktop Size',
          defaultValue: defaults.desktop,
          admin: { width: '18%' },
        },
        {
          name: 'fontSizeTablet',
          type: 'text',
          label: 'Tablet Size',
          defaultValue: defaults.tablet,
          admin: { width: '18%' },
        },
        {
          name: 'fontSizeMobile',
          type: 'text',
          label: 'Mobile Size',
          defaultValue: defaults.mobile,
          admin: { width: '18%' },
        },
        {
          name: 'fontWeight',
          type: 'text',
          label: 'Weight',
          defaultValue: defaults.weight,
          admin: { width: '16%' },
        },
        {
          name: 'lineHeight',
          type: 'text',
          label: 'Line Height',
          defaultValue: defaults.lineHeight || '1.2',
          admin: { width: '15%' },
        },
        {
          name: 'letterSpacing',
          type: 'text',
          label: 'Letter Spacing',
          defaultValue: defaults.letterSpacing || 'normal',
          admin: { width: '15%' },
        },
      ],
    },
  ],
})

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: {
    hidden: ({ user }) => !checkRole(user, ['admin']),
  },
  access: {
    read: () => true,
    update: canEditSiteSettings,
  },
  versions: {
    drafts: true,
  },
  hooks: {
    afterChange: [
      () => {
        revalidateLayout()
      },
    ],
  },
  fields: [
    {
      name: 'customSiteSettingsLayout',
      type: 'ui',
      admin: {
        components: {
          Field: '@/components/admin/SiteSettingsAdminLayout#SiteSettingsAdminLayout',
        },
      },
    },
    {
      type: 'tabs',
      admin: {
        className: 'site-settings-tabs mz-site-settings-native-hidden',
      },
      tabs: [
        // =========================================================================
        // 4. GENERAL SETTINGS
        // =========================================================================
        {
          name: 'general',
          label: 'General',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'siteName',
                  type: 'text',
                  label: 'Site Name',
                  defaultValue: 'Dariya',
                  required: true,
                  admin: { width: '50%' },
                },
                {
                  name: 'siteTagline',
                  type: 'text',
                  label: 'Site Tagline',
                  defaultValue: 'Digital Experience & Content Platform',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'siteDescription',
              type: 'textarea',
              label: 'Site Description',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'contactEmail',
                  type: 'email',
                  label: 'Contact Email',
                  admin: { width: '50%' },
                },
                {
                  name: 'contactPhone',
                  type: 'text',
                  label: 'Contact Phone',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'address',
              type: 'textarea',
              label: 'Address',
            },
            {
              name: 'copyrightText',
              type: 'text',
              label: 'Copyright Text',
            },
          ],
        },

        // =========================================================================
        // 5. BRANDING SETTINGS
        // =========================================================================
        {
          name: 'branding',
          label: 'Branding',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'primaryLogo',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Primary Logo (Main Website Logo)',
                  admin: { width: '50%' },
                },
                {
                  name: 'darkLogo',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Dark Logo (For Dark Backgrounds / Monochrome)',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'lightLogo',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Light Logo (For Light Backgrounds)',
                  admin: { width: '50%' },
                },
                {
                  name: 'favicon',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Favicon (Browser Tab Icon)',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'appleTouchIcon',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Apple Touch Icon (Mobile Shortcut Icon)',
                  admin: { width: '50%' },
                },
                {
                  name: 'defaultOgImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'OG Image (Social Sharing Banner)',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'adminLogo',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Admin Panel Full Logo (Sidebar & Auth Pages)',
                  admin: {
                    description:
                      'Custom logo displayed in the CMS sidebar header and admin login screens. Recommended height: 40-50px (SVG or PNG with transparent background).',
                    width: '50%',
                  },
                },
                {
                  name: 'adminIcon',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Admin Panel Compact Icon (Collapsed Sidebar)',
                  admin: {
                    description:
                      'Compact square icon displayed when the CMS sidebar is collapsed or on mobile devices. Recommended: 36x36px or square icon.',
                    width: '50%',
                  },
                },
              ],
            },
          ],
        },

        // =========================================================================
        // 6, 7, 8, 10, 11, 12, 13. THEME SETTINGS (Colors, Typography, Spacing, Buttons, Borders, Shadows)
        // =========================================================================
        {
          name: 'theme',
          label: 'Theme',
          fields: [
            // 6. GLOBAL COLORS
            {
              name: 'colors',
              type: 'group',
              label: 'Global Colors',
              admin: {
                hideGutter: true,
                style: {
                  marginBottom: '14px',
                  paddingBottom: '0px',
                },
              },
              fields: [
                // Brand Colors
                {
                  type: 'row',
                  fields: [
                    colorField({
                      name: 'primaryColor',
                      label: 'Primary Color',
                      defaultValue: '#124B41',
                      admin: { width: '33.33%' },
                    }),
                    colorField({
                      name: 'secondaryColor',
                      label: 'Secondary Color',
                      defaultValue: '#0D3831',
                      admin: { width: '33.33%' },
                    }),
                    colorField({
                      name: 'accentColor',
                      label: 'Accent Color',
                      defaultValue: '#38BDF8',
                      admin: { width: '33.33%' },
                    }),
                  ],
                },
                // Background Colors
                {
                  type: 'row',
                  fields: [
                    colorField({
                      name: 'backgroundColor',
                      label: 'Background Color',
                      defaultValue: '#FFFFFF',
                      admin: { width: '50%' },
                    }),
                    colorField({
                      name: 'secondaryBackground',
                      label: 'Secondary Background',
                      defaultValue: '#F8FAFC',
                      admin: { width: '50%' },
                    }),
                  ],
                },
                // Text Colors - Row 1
                {
                  type: 'row',
                  fields: [
                    colorField({
                      name: 'primaryTextColor',
                      label: 'Primary Text Color',
                      defaultValue: '#0F172A',
                      admin: { width: '50%' },
                    }),
                    colorField({
                      name: 'secondaryTextColor',
                      label: 'Secondary Text Color',
                      defaultValue: '#64748B',
                      admin: { width: '50%' },
                    }),
                  ],
                },
                // Text Colors - Row 2
                {
                  type: 'row',
                  fields: [
                    colorField({
                      name: 'headingColor',
                      label: 'Heading Color',
                      defaultValue: '#0F172A',
                      admin: { width: '50%' },
                    }),
                    colorField({
                      name: 'linkColor',
                      label: 'Link Color',
                      defaultValue: '#03594E',
                      admin: { width: '50%' },
                    }),
                  ],
                },
                // UI & Status Colors
                {
                  type: 'row',
                  fields: [
                    colorField({
                      name: 'borderColor',
                      label: 'Border Color',
                      defaultValue: '#E2E8F0',
                      admin: { width: '25%' },
                    }),
                    colorField({
                      name: 'successColor',
                      label: 'Success Color',
                      defaultValue: '#22C55E',
                      admin: { width: '25%' },
                    }),
                    colorField({
                      name: 'warningColor',
                      label: 'Warning Color',
                      defaultValue: '#F59E0B',
                      admin: { width: '25%' },
                    }),
                    colorField({
                      name: 'errorColor',
                      label: 'Error Color',
                      defaultValue: '#EF4444',
                      admin: { width: '25%' },
                    }),
                  ],
                },
              ],
            },

            // 7 & 8. TYPOGRAPHY & RESPONSIVE TYPOGRAPHY
            {
              name: 'typography',
              type: 'group',
              label: 'Typography Settings',
              admin: {
                hideGutter: true,
                style: {
                  marginBottom: '14px',
                  paddingBottom: '0px',
                },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'primaryFont',
                      type: 'select',
                      label: 'Primary Font',
                      enumName: 'site_primary_fonts',
                      defaultValue: 'Plus Jakarta Sans',
                      options: [
                        'Plus Jakarta Sans',
                        'Poppins',
                        'Montserrat',
                        'Inter',
                        'Roboto',
                        'Outfit',
                        'DM Sans',
                        'system-ui',
                      ],
                      admin: { width: '50%' },
                    },
                    {
                      name: 'secondaryFont',
                      type: 'select',
                      label: 'Secondary Font',
                      enumName: 'site_secondary_fonts',
                      defaultValue: 'Plus Jakarta Sans',
                      options: [
                        'Plus Jakarta Sans',
                        'Inter',
                        'Roboto',
                        'Open Sans',
                        'Lato',
                        'DM Sans',
                        'system-ui',
                      ],
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'headingFont',
                      type: 'select',
                      label: 'Heading Font',
                      enumName: 'site_heading_fonts',
                      defaultValue: 'Plus Jakarta Sans',
                      options: [
                        'Plus Jakarta Sans',
                        'Poppins',
                        'Montserrat',
                        'Playfair Display',
                        'Merriweather',
                        'Cinzel',
                        'EB Garamond',
                        'Outfit',
                        'system-ui',
                      ],
                      admin: { width: '50%' },
                    },
                    {
                      name: 'bodyFont',
                      type: 'select',
                      label: 'Body Font',
                      enumName: 'site_body_fonts',
                      defaultValue: 'Plus Jakarta Sans',
                      options: [
                        'Plus Jakarta Sans',
                        'Inter',
                        'Roboto',
                        'Open Sans',
                        'Lato',
                        'DM Sans',
                        'system-ui',
                      ],
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'baseFontSize',
                      type: 'number',
                      label: 'Base Font Size (px)',
                      defaultValue: 16,
                      admin: { width: '50%' },
                    },
                    {
                      name: 'baseLineHeight',
                      type: 'number',
                      label: 'Base Line Height',
                      defaultValue: 1.6,
                      admin: { width: '50%' },
                    },
                  ],
                },
                // Responsive Headings
                createTypographyElementGroup('h1', 'H1 Heading', {
                  desktop: '64px',
                  tablet: '48px',
                  mobile: '36px',
                  weight: '800',
                  lineHeight: '1.1',
                  letterSpacing: '-0.02em',
                }),
                createTypographyElementGroup('h2', 'H2 Heading', {
                  desktop: '48px',
                  tablet: '40px',
                  mobile: '30px',
                  weight: '700',
                  lineHeight: '1.2',
                  letterSpacing: '-0.01em',
                }),
                createTypographyElementGroup('h3', 'H3 Heading', {
                  desktop: '36px',
                  tablet: '30px',
                  mobile: '24px',
                  weight: '700',
                  lineHeight: '1.25',
                }),
                createTypographyElementGroup('h4', 'H4 Heading', {
                  desktop: '28px',
                  tablet: '24px',
                  mobile: '20px',
                  weight: '600',
                  lineHeight: '1.3',
                }),
                createTypographyElementGroup('h5', 'H5 Heading', {
                  desktop: '22px',
                  tablet: '20px',
                  mobile: '18px',
                  weight: '600',
                  lineHeight: '1.4',
                }),
                createTypographyElementGroup('h6', 'H6 Heading', {
                  desktop: '18px',
                  tablet: '16px',
                  mobile: '15px',
                  weight: '600',
                  lineHeight: '1.4',
                }),
                createTypographyElementGroup('body', 'Body Text', {
                  desktop: '18px',
                  tablet: '17px',
                  mobile: '16px',
                  weight: '400',
                  lineHeight: '1.6',
                }),
                createTypographyElementGroup('smallText', 'Small Text', {
                  desktop: '14px',
                  tablet: '13px',
                  mobile: '12px',
                  weight: '400',
                  lineHeight: '1.5',
                }),
                createTypographyElementGroup('caption', 'Caption Text', {
                  desktop: '12px',
                  tablet: '12px',
                  mobile: '11px',
                  weight: '500',
                  lineHeight: '1.4',
                }),
              ],
            },

            // 10. GLOBAL SPACING SYSTEM
            {
              name: 'spacing',
              type: 'group',
              label: 'Global Spacing System',
              admin: {
                hideGutter: true,
                style: {
                  marginBottom: '14px',
                  paddingBottom: '0px',
                },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'xs',
                      type: 'text',
                      label: 'XS Spacing',
                      defaultValue: '4px',
                      admin: { width: '25%' },
                    },
                    {
                      name: 'sm',
                      type: 'text',
                      label: 'SM Spacing',
                      defaultValue: '8px',
                      admin: { width: '25%' },
                    },
                    {
                      name: 'md',
                      type: 'text',
                      label: 'MD Spacing',
                      defaultValue: '16px',
                      admin: { width: '25%' },
                    },
                    {
                      name: 'lg',
                      type: 'text',
                      label: 'LG Spacing',
                      defaultValue: '24px',
                      admin: { width: '25%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'xl',
                      type: 'text',
                      label: 'XL Spacing',
                      defaultValue: '40px',
                      admin: { width: '33.33%' },
                    },
                    {
                      name: 'twoXl',
                      type: 'text',
                      label: '2XL Spacing',
                      defaultValue: '64px',
                      admin: { width: '33.33%' },
                    },
                    {
                      name: 'threeXl',
                      type: 'text',
                      label: '3XL Spacing',
                      defaultValue: '96px',
                      admin: { width: '33.33%' },
                    },
                  ],
                },
              ],
            },

            // 12. BORDER & RADIUS SETTINGS
            {
              name: 'bordersAndRadius',
              type: 'group',
              label: 'Border & Radius Settings',
              admin: {
                hideGutter: true,
                style: {
                  marginBottom: '14px',
                  paddingBottom: '0px',
                },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'smallRadius',
                      type: 'text',
                      label: 'Small Radius',
                      defaultValue: '4px',
                      admin: { width: '33.33%' },
                    },
                    {
                      name: 'mediumRadius',
                      type: 'text',
                      label: 'Medium Radius',
                      defaultValue: '8px',
                      admin: { width: '33.33%' },
                    },
                    {
                      name: 'largeRadius',
                      type: 'text',
                      label: 'Large Radius',
                      defaultValue: '16px',
                      admin: { width: '33.33%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'cardRadius',
                      type: 'text',
                      label: 'Card Radius',
                      defaultValue: '20px',
                      admin: { width: '33.33%' },
                    },
                    {
                      name: 'buttonRadius',
                      type: 'text',
                      label: 'Button Radius',
                      defaultValue: '8px',
                      admin: { width: '33.33%' },
                    },
                    {
                      name: 'inputRadius',
                      type: 'text',
                      label: 'Input Radius',
                      defaultValue: '8px',
                      admin: { width: '33.33%' },
                    },
                  ],
                },
              ],
            },

            // 13. SHADOW SETTINGS
            {
              name: 'shadows',
              type: 'group',
              label: 'Shadow Settings',
              admin: {
                hideGutter: true,
                style: {
                  marginBottom: '14px',
                  paddingBottom: '0px',
                },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'smallShadow',
                      type: 'text',
                      label: 'Small Shadow',
                      defaultValue: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'mediumShadow',
                      type: 'text',
                      label: 'Medium Shadow',
                      defaultValue: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'largeShadow',
                      type: 'text',
                      label: 'Large Shadow',
                      defaultValue: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'cardShadow',
                      type: 'text',
                      label: 'Card Shadow',
                      defaultValue: '0 10px 30px rgba(0, 0, 0, 0.08)',
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'dropdownShadow',
                      type: 'text',
                      label: 'Dropdown Shadow',
                      defaultValue:
                        '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'modalShadow',
                      type: 'text',
                      label: 'Modal Shadow',
                      defaultValue: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
          ],
        },

        // =========================================================================
        // 11. BUTTONS SETTINGS TAB
        // =========================================================================
        {
          name: 'buttons',
          label: 'Buttons',
          fields: [
            {
              name: 'primaryButton',
              type: 'group',
              label: 'Primary Button Style',
              fields: [
                {
                  type: 'row',
                  fields: [
                    colorField({
                      name: 'backgroundColor',
                      label: 'Background Color',
                      defaultValue: '#03594E',
                      admin: { width: '50%' },
                    }),
                    colorField({
                      name: 'textColor',
                      label: 'Text Color',
                      defaultValue: '#FFFFFF',
                      admin: { width: '50%' },
                    }),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    colorField({
                      name: 'borderColor',
                      label: 'Border Color',
                      defaultValue: '#03594E',
                      admin: { width: '33.33%' },
                    }),
                    {
                      name: 'borderWidth',
                      type: 'text',
                      label: 'Border Width',
                      defaultValue: '1px',
                      admin: { width: '33.33%' },
                    },
                    {
                      name: 'borderRadius',
                      type: 'text',
                      label: 'Border Radius',
                      defaultValue: '12px',
                      admin: { width: '33.33%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'padding',
                      type: 'text',
                      label: 'Padding (Y X)',
                      defaultValue: '14px 28px',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'fontSize',
                      type: 'text',
                      label: 'Font Size',
                      defaultValue: '16px',
                      admin: { width: '25%' },
                    },
                    {
                      name: 'fontWeight',
                      type: 'select',
                      label: 'Font Weight',
                      enumName: 'site_btn_fw_p',
                      defaultValue: '600',
                      options: ['400', '500', '600', '700', '800'],
                      admin: { width: '25%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    colorField({
                      name: 'hoverBackground',
                      label: 'Hover Background',
                      defaultValue: '#024037',
                      admin: { width: '50%' },
                    }),
                    colorField({
                      name: 'hoverTextColor',
                      label: 'Hover Text Color',
                      defaultValue: '#FFFFFF',
                      admin: { width: '50%' },
                    }),
                  ],
                },
              ],
            },
            {
              name: 'secondaryButton',
              type: 'group',
              label: 'Secondary Button Style',
              fields: [
                {
                  type: 'row',
                  fields: [
                    colorField({
                      name: 'backgroundColor',
                      label: 'Background Color',
                      defaultValue: '#EAB308',
                      admin: { width: '50%' },
                    }),
                    colorField({
                      name: 'textColor',
                      label: 'Text Color',
                      defaultValue: '#0F172A',
                      admin: { width: '50%' },
                    }),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    colorField({
                      name: 'borderColor',
                      label: 'Border Color',
                      defaultValue: '#EAB308',
                      admin: { width: '33.33%' },
                    }),
                    {
                      name: 'borderWidth',
                      type: 'text',
                      label: 'Border Width',
                      defaultValue: '1px',
                      admin: { width: '33.33%' },
                    },
                    {
                      name: 'borderRadius',
                      type: 'text',
                      label: 'Border Radius',
                      defaultValue: '12px',
                      admin: { width: '33.33%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'padding',
                      type: 'text',
                      label: 'Padding (Y X)',
                      defaultValue: '14px 28px',
                      admin: { width: '50%' },
                    },
                    {
                      name: 'fontSize',
                      type: 'text',
                      label: 'Font Size',
                      defaultValue: '16px',
                      admin: { width: '25%' },
                    },
                    {
                      name: 'fontWeight',
                      type: 'select',
                      label: 'Font Weight',
                      enumName: 'site_btn_fw_s',
                      defaultValue: '600',
                      options: ['400', '500', '600', '700', '800'],
                      admin: { width: '25%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    colorField({
                      name: 'hoverBackground',
                      label: 'Hover Background',
                      defaultValue: '#CA8A04',
                      admin: { width: '50%' },
                    }),
                    colorField({
                      name: 'hoverTextColor',
                      label: 'Hover Text Color',
                      defaultValue: '#0F172A',
                      admin: { width: '50%' },
                    }),
                  ],
                },
              ],
            },
            {
              name: 'defaultVariant',
              type: 'select',
              label: 'Default Button Variant',
              enumName: 'site_btn_variants',
              defaultValue: 'primary',
              options: [
                { label: 'Primary', value: 'primary' },
                { label: 'Secondary', value: 'secondary' },
                { label: 'Outline', value: 'outline' },
                { label: 'Ghost', value: 'ghost' },
                { label: 'Link', value: 'link' },
              ],
            },
          ],
        },

        // =========================================================================
        // 9. CONTAINER & LAYOUT SETTINGS
        // =========================================================================
        {
          name: 'layout',
          label: 'Layout',
          fields: [
            {
              name: 'container',
              type: 'group',
              label: 'Container Settings',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'maxContainerWidth',
                      type: 'number',
                      label: 'Max Container Width (px)',
                      defaultValue: 1440,
                      admin: { width: '33.33%' },
                    },
                    {
                      name: 'desktopContainerWidth',
                      type: 'number',
                      label: 'Desktop Container Width (px)',
                      defaultValue: 1280,
                      admin: { width: '33.33%' },
                    },
                    {
                      name: 'tabletContainerWidth',
                      type: 'number',
                      label: 'Tablet Container Width (px)',
                      defaultValue: 768,
                      admin: { width: '33.33%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'responsive',
              type: 'group',
              label: 'Responsive & Spacing Layout',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'desktopPadding',
                      type: 'number',
                      label: 'Desktop Container Padding (px)',
                      defaultValue: 40,
                      admin: { width: '33.33%' },
                    },
                    {
                      name: 'tabletPadding',
                      type: 'number',
                      label: 'Tablet Container Padding (px)',
                      defaultValue: 30,
                      admin: { width: '33.33%' },
                    },
                    {
                      name: 'mobileContainerPadding',
                      type: 'number',
                      label: 'Mobile Container Padding (px)',
                      defaultValue: 20,
                      admin: { width: '33.33%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'sectionDefaultPadding',
                      type: 'number',
                      label: 'Section Default Padding (px)',
                      defaultValue: 80,
                      admin: { width: '33.33%' },
                    },
                    {
                      name: 'gridGap',
                      type: 'number',
                      label: 'Grid Gap (px)',
                      defaultValue: 32,
                      admin: { width: '33.33%' },
                    },
                    {
                      name: 'columnGap',
                      type: 'number',
                      label: 'Column Gap (px)',
                      defaultValue: 24,
                      admin: { width: '33.33%' },
                    },
                  ],
                },
              ],
            },
          ],
        },

        // =========================================================================
        // 17. ANIMATION SETTINGS
        // =========================================================================
        {
          name: 'animation',
          label: 'Animation',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'enableAnimations',
                  type: 'checkbox',
                  label: 'Enable Animations Website-Wide',
                  defaultValue: true,
                  admin: { width: '50%' },
                },
                {
                  name: 'respectReducedMotion',
                  type: 'checkbox',
                  label: 'Respect Reduced Motion (Accessibility)',
                  defaultValue: true,
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'defaultAnimationDuration',
                  type: 'text',
                  label: 'Default Animation Duration',
                  defaultValue: '600ms',
                  admin: { width: '50%' },
                },
                {
                  name: 'defaultAnimationEasing',
                  type: 'select',
                  label: 'Default Animation Easing',
                  enumName: 'site_anim_easings',
                  defaultValue: 'ease-out',
                  options: [
                    { label: 'ease-out', value: 'ease-out' },
                    { label: 'ease-in-out', value: 'ease-in-out' },
                    { label: 'ease-in', value: 'ease-in' },
                    { label: 'linear', value: 'linear' },
                    {
                      label: 'Smooth Spring (cubic-bezier(0.16, 1, 0.3, 1))',
                      value: 'cubic-bezier(0.16, 1, 0.3, 1)',
                    },
                  ],
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'pageTransition',
                  type: 'select',
                  label: 'Page Transition',
                  enumName: 'site_page_transitions',
                  defaultValue: 'fade',
                  options: [
                    { label: 'Fade', value: 'fade' },
                    { label: 'Slide Up', value: 'slide' },
                    { label: 'Zoom In', value: 'zoom' },
                    { label: 'None', value: 'none' },
                  ],
                  admin: { width: '50%' },
                },
                {
                  name: 'scrollAnimation',
                  type: 'select',
                  label: 'Scroll Entrance Animation',
                  enumName: 'site_scroll_animations',
                  defaultValue: 'fade-up',
                  options: [
                    { label: 'Fade Up', value: 'fade-up' },
                    { label: 'Fade In', value: 'fade-in' },
                    { label: 'Zoom In', value: 'zoom-in' },
                    { label: 'None', value: 'none' },
                  ],
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'hoverAnimation',
              type: 'checkbox',
              label: 'Enable Interactive Hover & Micro-Animations',
              defaultValue: true,
            },
          ],
        },

        // =========================================================================
        // 18. SEO SETTINGS
        // =========================================================================
        {
          name: 'seo',
          label: 'SEO',
          fields: [
            {
              name: 'defaultMetaTitle',
              type: 'text',
              label: 'Default Meta Title',
            },
            {
              name: 'defaultMetaDescription',
              type: 'textarea',
              label: 'Default Meta Description',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'siteUrl',
                  type: 'text',
                  label: 'Site Canonical URL',
                  admin: { width: '50%' },
                },
                {
                  name: 'googleVerification',
                  type: 'text',
                  label: 'Google Search Console Verification Code',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'defaultOgImage',
              type: 'upload',
              relationTo: 'media',
              label: 'OG Image (Social Sharing Banner)',
            },
            {
              name: 'robotsDefault',
              type: 'select',
              label: 'Robots Default Directive',
              enumName: 'site_robots_directives',
              defaultValue: 'index, follow',
              options: [
                { label: 'index, follow (Standard / Recommended)', value: 'index, follow' },
                { label: 'noindex, follow (Do not index in search)', value: 'noindex, follow' },
                { label: 'noindex, nofollow (Private / Staging)', value: 'noindex, nofollow' },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'keywords',
                  type: 'text',
                  label: 'Meta Keywords (comma separated)',
                  admin: { width: '50%' },
                },
                {
                  name: 'googleAnalyticsId',
                  type: 'text',
                  label: 'Google Analytics ID (e.g. G-XXXXX)',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'twitterHandle',
              type: 'text',
              label: 'Twitter / X Handle (e.g. @daryabrand)',
            },
          ],
        },

        // =========================================================================
        // 19. SMTP CONFIGURE (Google & Brevo with dynamic fields)
        // =========================================================================
        {
          label: 'SMTP Configure',
          fields: [
            {
              name: 'smtpSettings',
              type: 'group',
              label: 'SMTP Mail Configuration',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'enabled',
                      type: 'checkbox',
                      label: 'Enable SMTP Email Dispatching',
                      defaultValue: true,
                      admin: {
                        width: '50%',
                      },
                    },
                    {
                      name: 'provider',
                      type: 'select',
                      label: 'Select SMTP Provider',
                      enumName: 'site_smtp_provider',
                      defaultValue: 'google',
                      options: [
                        { label: 'Google SMTP (Gmail / Google Workspace)', value: 'google' },
                        { label: 'Brevo SMTP (Formerly Sendinblue)', value: 'brevo' },
                      ],
                      admin: {
                        width: '50%',
                      },
                    },
                  ],
                },

                // ==========================================
                // GOOGLE SMTP CONFIGURATION
                // ==========================================
                {
                  name: 'google',
                  type: 'group',
                  label: 'Google SMTP Configuration',
                  admin: {
                    condition: (_, siblingData) => siblingData?.provider === 'google',
                  },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'fromName',
                          type: 'text',
                          label: 'From Sender Name',
                          admin: {
                            width: '50%',
                            placeholder: 'e.g., Dariya Notifications',
                          },
                        },
                        {
                          name: 'fromEmail',
                          type: 'email',
                          label: 'From Email Address',
                          admin: {
                            width: '50%',
                            placeholder: 'e.g., notifications@dariya.com',
                          },
                        },
                      ],
                    },
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'user',
                          type: 'text',
                          label: 'Gmail / Google Email Address (User ID)',
                          admin: {
                            width: '50%',
                            placeholder: 'youraccount@gmail.com',
                          },
                        },
                        {
                          name: 'appPassword',
                          type: 'text',
                          label: 'Google App Password (16-Digit Key)',
                          admin: {
                            width: '50%',
                            placeholder: 'xxxx xxxx xxxx xxxx',
                          },
                        },
                      ],
                    },
                  ],
                },

                // ==========================================
                // BREVO SMTP CONFIGURATION
                // ==========================================
                {
                  name: 'brevo',
                  type: 'group',
                  label: 'Brevo SMTP Configuration',
                  admin: {
                    condition: (_, siblingData) => siblingData?.provider === 'brevo',
                  },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'fromName',
                          type: 'text',
                          label: 'From Sender Name',
                          admin: {
                            width: '50%',
                            placeholder: 'e.g., Dariya Notifications',
                          },
                        },
                        {
                          name: 'fromEmail',
                          type: 'email',
                          label: 'From Email Address (Verified in Brevo)',
                          admin: {
                            width: '50%',
                            placeholder: 'info@dariya.com',
                          },
                        },
                      ],
                    },
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'brevoUser',
                          type: 'text',
                          label: 'Brevo SMTP Login / Email',
                          admin: {
                            width: '50%',
                            placeholder: 'e.g., 7f8b9a001@smtp-brevo.com',
                          },
                        },
                        {
                          name: 'brevoKey',
                          type: 'text',
                          label: 'Brevo SMTP Key / Master Password',
                          admin: {
                            width: '50%',
                            placeholder: 'xsmtpsib-...',
                          },
                        },
                      ],
                    },
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'brevoHost',
                          type: 'text',
                          label: 'Brevo SMTP Host',
                          defaultValue: 'smtp-relay.brevo.com',
                          admin: {
                            width: '50%',
                            readOnly: true,
                          },
                        },
                        {
                          name: 'brevoPort',
                          type: 'number',
                          label: 'Brevo SMTP Port',
                          defaultValue: 587,
                          admin: {
                            width: '50%',
                            readOnly: true,
                          },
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
    },
  ],
}

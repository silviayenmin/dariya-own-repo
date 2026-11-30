import type { Block } from 'payload'

export const HeroBlock: Block = {
  slug: 'hero',
  labels: {
    singular: 'Hero Section',
    plural: 'Hero Sections',
  },
  imageURL: '/images/hero-tablet-mockup.png',
  imageAltText: 'Hero Section with Tablet Mockup & Partner Banner',
  fields: [
    {
      type: 'collapsible',
      label: 'Main Heading & CTA Button',
      admin: {
        initCollapsed: false,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'headlineTeal',
              type: 'text',
              label: 'Headline 1 (Teal Accent)',
              defaultValue: 'Run and manage',
              admin: {
                width: '33%',
                placeholder: 'e.g. Run and manage',
              },
            },
            {
              name: 'headlineDark',
              type: 'text',
              label: 'Headline 2 (Dark Text)',
              defaultValue: 'your restaurant',
              admin: {
                width: '33%',
                placeholder: 'e.g. your restaurant',
              },
            },
            {
              name: 'headlineItalic',
              type: 'text',
              label: 'Headline 3 (Muted Italic)',
              defaultValue: 'seamlessly.',
              admin: {
                width: '34%',
                placeholder: 'e.g. seamlessly.',
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'ctaText',
              type: 'text',
              label: 'CTA Button Text',
              defaultValue: 'See How It Works',
              admin: {
                width: '50%',
                placeholder: 'e.g. See How It Works',
              },
            },
            {
              name: 'ctaUrl',
              type: 'text',
              label: 'CTA Button URL / Anchor',
              defaultValue: '#how-it-works',
              admin: {
                width: '50%',
                placeholder: 'e.g. #how-it-works or /contact',
              },
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Center Tablet Mockup & Media',
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'tabletImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Tablet / Device Mockup (Optional - leaves default if unset)',
              admin: {
                width: '60%',
                description: 'Upload high-res mockup PNG with transparent background. Falls back to default POS mockup.',
              },
            },
            {
              name: 'tabletAlt',
              type: 'text',
              label: 'Mockup Image Alt Text',
              defaultValue: 'Darya Restaurant Management POS & Orders System',
              admin: {
                width: '40%',
              },
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Right Side Narrative & Social Proof',
      admin: {
        initCollapsed: false,
      },
      fields: [
        {
          name: 'description',
          type: 'textarea',
          label: 'Narrative Copy / Description',
          defaultValue:
            'From orders and kitchen operations to inventory, workforce and financial performance, Darya connects every part of your restaurant business in one platform.',
          admin: {
            rows: 3,
            placeholder: 'Enter hero paragraph description...',
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'userCount',
              type: 'text',
              label: 'Stat Counter (e.g. 2.3M+)',
              defaultValue: '2.3M+',
              admin: {
                width: '35%',
                placeholder: '2.3M+',
              },
            },
            {
              name: 'avatarImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Avatar Cluster Image (Optional)',
              admin: {
                width: '65%',
                description: 'Cluster of 3 customer avatar circles. Falls back to default if unset.',
              },
            },
          ],
        },
        {
          name: 'userSubtext',
          type: 'textarea',
          label: 'Social Proof Subtext',
          defaultValue: 'Trusted to use by millions users over 140 countries',
          admin: {
            rows: 2,
            placeholder: 'Trusted to use by millions users over 140 countries',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Teal Banner, Marquee Ticker & Partner Logos',
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'marqueeText',
          type: 'text',
          label: 'Marquee / Ticker Words (Separated by dot or space)',
          defaultValue: 'MANAGEMENT • ORGANIZE •',
          admin: {
            placeholder: 'MANAGEMENT • ORGANIZE •',
            description: 'Repeated automatically in the background ticker above the divider line.',
          },
        },
        {
          name: 'bannerHeading',
          type: 'textarea',
          label: 'Banner Center Heading Statement',
          defaultValue: 'Collaborating with industry leaders to\ntransform financial services.',
          admin: {
            rows: 2,
            placeholder: 'Collaborating with industry leaders to transform financial services.',
          },
        },
        {
          name: 'bannerBgImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Banner Silk Background Image (Optional)',
          admin: {
            description: 'Custom silk/texture image for the curved banner. Falls back to default teal silk texture.',
          },
        },
        {
          name: 'partnerLogos',
          type: 'array',
          label: 'Custom Partner Logos (Optional)',
          labels: {
            singular: 'Logo',
            plural: 'Logos',
          },
          admin: {
            description:
              'Add custom client / partner logos. If left empty, default partner logos (Kyan, Logoipsum, Circle, Stari, Hexa, Acme, Amara) will display automatically.',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'name',
                  type: 'text',
                  label: 'Brand / Company Name',
                  admin: {
                    width: '40%',
                  },
                },
                {
                  name: 'logo',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'White SVG / PNG Logo',
                  admin: {
                    width: '60%',
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}

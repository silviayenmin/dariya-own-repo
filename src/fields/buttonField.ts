import type { Field } from 'payload'

export interface CreateButtonFieldOptions {
  name: string
  label: string
  defaultText?: string
  defaultUrl?: string
  defaultLinkType?: 'page' | 'custom'
  showOpenInNewTab?: boolean
}

export function createButtonField({
  name,
  label,
  defaultText = 'Learn More',
  defaultUrl = '/',
  defaultLinkType = 'page',
  showOpenInNewTab = true,
}: CreateButtonFieldOptions): Field {
  return {
    name,
    type: 'group',
    label,
    admin: {
      hideGutter: true,
      style: {
        marginTop: '0px',
        paddingTop: '0px',
        marginBottom: '0px',
        paddingBottom: '0px',
      },
    },
    fields: [
      {
        name: 'text',
        type: 'text',
        label: 'Button Label / Text',
        defaultValue: defaultText,
      },
      {
        name: 'linkType',
        type: 'radio',
        enumName: 'btn_link_type',
        label: 'Link Target Type',
        defaultValue: defaultLinkType,
        options: [
          { label: 'Select CMS Page', value: 'page' },
          { label: 'Custom URL / Anchor', value: 'custom' },
        ],
        admin: {
          layout: 'horizontal',
          style: {
            marginTop: '6px',
            marginBottom: '6px',
          },
        },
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
              width: showOpenInNewTab ? '75%' : '100%',
              condition: (_, siblingData) => siblingData?.linkType === 'page',
            },
          },
          {
            name: 'customUrl',
            type: 'text',
            label: 'Custom URL / Path / Anchor',
            defaultValue: defaultUrl,
            admin: {
              width: showOpenInNewTab ? '75%' : '100%',
              condition: (_, siblingData) => siblingData?.linkType === 'custom',
            },
          },
          ...(showOpenInNewTab
            ? [
                {
                  name: 'openInNewTab',
                  type: 'checkbox' as const,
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
              ]
            : []),
        ],
      },
    ],
  }
}

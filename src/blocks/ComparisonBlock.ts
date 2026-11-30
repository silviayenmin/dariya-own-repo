import type { Block } from 'payload'

export const ComparisonBlock: Block = {
  slug: 'comparison',
  labels: {
    singular: 'Comparison / Why Different Section',
    plural: 'Comparison / Why Different Sections',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Header & Title',
          fields: [
            {
              name: 'badgeText',
              type: 'text',
              label: 'Eyebrow Pill Badge Text',
              defaultValue: "Why it's different",
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'headlineMain',
                  type: 'text',
                  label: 'Headline Main (Before Highlight)',
                  defaultValue: 'Same raw data. A completely',
                  admin: {
                    width: '45%',
                  },
                },
                {
                  name: 'headlineHighlight',
                  type: 'text',
                  label: 'Headline Highlight (Teal)',
                  defaultValue: 'different',
                  admin: {
                    width: '25%',
                  },
                },
                {
                  name: 'headlineEnd',
                  type: 'text',
                  label: 'Headline End (After Highlight)',
                  defaultValue: 'answer.',
                  admin: {
                    width: '30%',
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'The Old Way (Left Card)',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'oldWaySubtitle',
                  type: 'text',
                  label: 'Category Subtitle',
                  defaultValue: 'THE OLD WAY',
                  admin: {
                    width: '35%',
                  },
                },
                {
                  name: 'oldWayTitle',
                  type: 'text',
                  label: 'Card Title',
                  defaultValue: 'What your accountant gives you',
                  admin: {
                    width: '65%',
                  },
                },
              ],
            },
            {
              name: 'oldWayItems',
              type: 'array',
              label: 'Old Way Points / Limitations',
              labels: {
                singular: 'Point',
                plural: 'Points',
              },
              defaultValue: [
                { text: 'One net figure, weeks after the month closes' },
                { text: 'No breakdown by dish, channel or outlet' },
                { text: 'Aggregator payouts never truly reconciled' },
                { text: 'Statutory view only food cost from purchases, not consumption' },
                { text: 'You wait for it on their schedule' },
              ],
              fields: [
                {
                  name: 'text',
                  type: 'text',
                  label: 'Point Description',
                  required: true,
                },
              ],
            },
          ],
        },
        {
          label: 'The DaryaOS Way (Right Card)',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'newWaySubtitle',
                  type: 'text',
                  label: 'Category Subtitle',
                  defaultValue: 'THE DARYAOS WAY',
                  admin: {
                    width: '35%',
                  },
                },
                {
                  name: 'newWayTitle',
                  type: 'text',
                  label: 'Card Title',
                  defaultValue: 'What DaryaOS gives you',
                  admin: {
                    width: '65%',
                  },
                },
              ],
            },
            {
              name: 'newWayItems',
              type: 'array',
              label: 'DaryaOS Way Benefits',
              labels: {
                singular: 'Benefit',
                plural: 'Benefits',
              },
              defaultValue: [
                { text: 'A full management P&L, the moment you import' },
                { text: 'Sliced by dish, by channel, by outlet' },
                { text: 'Every Swiggy & Zomato payout matched, shortfalls flagged' },
                { text: 'True consumption-based food cost, with wastage exposed' },
                { text: 'Self-service: pull it whenever you want to look' },
              ],
              fields: [
                {
                  name: 'text',
                  type: 'text',
                  label: 'Benefit Description',
                  required: true,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}

import type { Block } from 'payload'

export const WhyMarginsVanishBlock: Block = {
  slug: 'why-margins-vanish',
  labels: {
    singular: 'Why Margins Vanish Section',
    plural: 'Why Margins Vanish Sections',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Header & Narrative',
          fields: [
            {
              name: 'badgeText',
              type: 'text',
              label: 'Eyebrow Pill Badge Text',
              defaultValue: 'Why margins vanish',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'headlineMain',
                  type: 'text',
                  label: 'Headline Main (Line 1 & 2)',
                  defaultValue: "You're not short on software. You're short on",
                  admin: {
                    width: '60%',
                  },
                },
                {
                  name: 'headlineHighlight',
                  type: 'text',
                  label: 'Headline Highlight (Teal)',
                  defaultValue: 'one trustworthy',
                  admin: {
                    width: '20%',
                  },
                },
                {
                  name: 'headlineEnd',
                  type: 'text',
                  label: 'Headline End (After Highlight)',
                  defaultValue: 'number.',
                  admin: {
                    width: '20%',
                  },
                },
              ],
            },
            {
              name: 'narrativeText',
              type: 'textarea',
              label: 'Narrative Description (Top Right)',
              defaultValue:
                'A single outlet already runs a POS, a Swiggy dashboard, a Zomato dashboard, WhatsApp groups, and a once-a-month accountant. None of them agree and none of them answer the three questions an owner asks every day.',
            },
          ],
        },
        {
          label: 'Card 01 - Am I making money?',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'card1Number',
                  type: 'text',
                  label: 'Watermark Number',
                  defaultValue: '01',
                  admin: { width: '20%' },
                },
                {
                  name: 'card1Title',
                  type: 'text',
                  label: 'Card Title',
                  defaultValue: 'Am I making money?',
                  admin: { width: '80%' },
                },
              ],
            },
            {
              name: 'card1Subtitle',
              type: 'textarea',
              label: 'Card Subtitle',
              defaultValue:
                'Food cost drifts to 35%, labour creeps past plan and the coarse monthly number never shows you which.',
            },
            {
              name: 'card1ChartLabel',
              type: 'text',
              label: 'Inner Chart Header Label',
              defaultValue:
                'Recoverable leakage per outlet, per month, for a restaurant doing meaningful volume.',
            },
          ],
        },
        {
          label: 'Card 02 - Where am I losing it?',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'card2Number',
                  type: 'text',
                  label: 'Watermark Number',
                  defaultValue: '02',
                  admin: { width: '20%' },
                },
                {
                  name: 'card2Title',
                  type: 'text',
                  label: 'Card Title',
                  defaultValue: 'Where am I losing it?',
                  admin: { width: '80%' },
                },
              ],
            },
            {
              name: 'card2Subtitle',
              type: 'textarea',
              label: 'Card Subtitle',
              defaultValue:
                'Portion creep, wastage, stale recipe costs and aggregator commission all leak quietly, invisible in a statutory P&L.',
            },
            {
              name: 'card2PillTitle',
              type: 'text',
              label: 'Teal Card Highlight Title',
              defaultValue: 'Portion + Waste',
            },
            {
              name: 'card2PillSubtitle',
              type: 'text',
              label: 'Teal Card Highlight Subtitle',
              defaultValue: 'Recipe costs & aggregator commissions',
            },
          ],
        },
        {
          label: 'Card 03 - What do I do about it?',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'card3Number',
                  type: 'text',
                  label: 'Watermark Number',
                  defaultValue: '03',
                  admin: { width: '20%' },
                },
                {
                  name: 'card3Title',
                  type: 'text',
                  label: 'Card Title',
                  defaultValue: 'What do I do about it?',
                  admin: { width: '80%' },
                },
              ],
            },
            {
              name: 'card3Subtitle',
              type: 'textarea',
              label: 'Card Subtitle',
              defaultValue:
                "You can't act on a number you can't see until the accountant delivers it. DaryaOS puts it in your hands, on demand.",
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'card3StatValue',
                  type: 'text',
                  label: 'Stat Value',
                  defaultValue: '18% GST',
                  admin: { width: '30%' },
                },
                {
                  name: 'card3StatLabel',
                  type: 'text',
                  label: 'Stat Description',
                  defaultValue:
                    'On commission with no input credit on the 5% scheme, plus 194-O TDS unclaimed and 9(5) sales taxed twice.',
                  admin: { width: '70%' },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}

export default WhyMarginsVanishBlock

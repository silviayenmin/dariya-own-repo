import type { Field } from 'payload'

/**
 * Reusable createdBy relationship field
 * Automatically tracks and attaches the logged-in user when a document is created.
 */
export const createdByField: Field = {
  name: 'createdBy',
  type: 'relationship',
  relationTo: 'users',
  label: 'Created By',
  admin: {
    hidden: true,
    position: 'sidebar',
    readOnly: true,
    description: 'User who created this page/document',
    components: {
      Cell: '@/components/admin/CreatedByCell#CreatedByCell',
    },
  },
  hooks: {
    beforeChange: [
      ({ req, operation, value }) => {
        // Automatically assign logged-in user on create
        if (operation === 'create' && req?.user) {
          return req.user.id
        }
        // Preserve original creator on subsequent updates
        return value
      },
    ],
  },
}

/**
 * Reusable read-only Created By sidebar card UI field
 */
export const createdByCardField: Field = {
  name: 'createdByCard',
  type: 'ui',
  label: 'Created By',
  admin: {
    position: 'sidebar',
    disableListColumn: true,
    components: {
      Field: '@/components/admin/CreatedByCardField#CreatedByCardField',
    },
  },
}

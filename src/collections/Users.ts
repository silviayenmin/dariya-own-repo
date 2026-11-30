import { APIError, type CollectionConfig } from 'payload'
import type { User } from '../payload-types'
import { isAdmin, isAdminFieldLevel, checkRole } from '../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'firstName',
    defaultColumns: ['firstName', 'lastName', 'email', 'mobileNumber', 'role', 'status', 'actions'],
    hidden: ({ user }) => !checkRole(user, ['admin']),
    components: {
      views: {
        edit: {
          root: {
            Component: '@/components/admin/CustomUserView#CustomUserView',
          },
        },
      },
    },
  },
  access: {
    create: isAdmin,
    read: ({ req: { user } }) => {
      if (!user) return false
      if ((user as any).status === 'inactive') return false
      if (checkRole(user, ['admin'])) return true
      return {
        id: {
          equals: user.id,
        },
      }
    },
    update: ({ req: { user } }) => {
      if (!user) return false
      if ((user as any).status === 'inactive') return false
      if (checkRole(user, ['admin'])) return true
      return {
        id: {
          equals: user.id,
        },
      }
    },
    delete: isAdmin,
  },
  hooks: {
    beforeOperation: [
      async ({ args, operation }) => {
        if (operation === 'login') {
          const emailOrUsername =
            typeof args.data?.email === 'string'
              ? args.data.email.toLowerCase().trim()
              : typeof (args.data as any)?.username === 'string'
                ? (args.data as any).username.toLowerCase().trim()
                : null

          if (emailOrUsername && args.req?.payload) {
            const found = await args.req.payload.find({
              collection: 'users',
              where: {
                email: {
                  equals: emailOrUsername,
                },
              },
              limit: 1,
              pagination: false,
              overrideAccess: true,
            })

            const targetUser = found.docs[0] as any
            if (targetUser && targetUser.status === 'inactive') {
              throw new APIError(
                'Your account has been deactivated. Please contact your administrator for assistance.',
                403,
                { code: 'ACCOUNT_DEACTIVATED' },
                true,
              )
            }
          }
        }
        return args
      },
    ],
    beforeLogin: [
      ({ user }) => {
        if (user && (user as any).status === 'inactive') {
          throw new APIError(
            'Your account has been deactivated. Please contact your administrator for assistance.',
            403,
            { code: 'ACCOUNT_DEACTIVATED' },
            true,
          )
        }
        return user
      },
    ],
    refresh: [
      ({ user }) => {
        if (user && (user as any).status === 'inactive') {
          throw new APIError(
            'Your account has been deactivated. Please contact your administrator for assistance.',
            403,
            { code: 'ACCOUNT_DEACTIVATED' },
            true,
          )
        }
      },
    ],
    afterMe: [
      ({ response }) => {
        const res = response as { user?: User | null; [key: string]: unknown } | null | undefined
        if (res?.user && res.user.status === 'inactive') {
          return {
            ...res,
            user: null,
            token: undefined,
            exp: undefined,
          }
        }
        return response
      },
    ],
    afterRead: [
      ({ doc }) => {
        if (doc) {
          if (!doc.role) (doc as any).role = 'admin'
          if (!doc.status) (doc as any).status = 'active'
        }
        return doc
      },
    ],
    afterLogin: [
      async ({ req, user }) => {
        if (user && (!user.role || !(user as any).status)) {
          try {
            await req.payload.update({
              collection: 'users',
              id: user.id,
              data: {
                role: user.role || 'admin',
                status: (user as any).status || 'active',
              },
              overrideAccess: true,
            })
          } catch {
            // non-blocking fallback
          }
        }
        return user
      },
    ],
  },
  auth: {
    tokenExpiration: 86400, // 24 hours
    forgotPassword: {
      generateEmailSubject: () => 'Reset Your Password - Dariya',
      generateEmailHTML: (args) => {
        const token = args?.token || ''
        const user = args?.user as any
        const name = user?.firstName
          ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ''}`
          : 'Administrator'

        let origin = process.env.NEXT_PUBLIC_SERVER_URL || ''
        if (!origin && args?.req) {
          try {
            const host = args.req.headers?.get('host')
            const proto = args.req.headers?.get('x-forwarded-proto') || 'http'
            if (host) origin = `${proto}://${host}`
          } catch {}
        }
        if (!origin) origin = 'http://localhost:3000'

        const resetUrl = `${origin.replace(/\/+$/, '')}/admin/reset/${token}`

        return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Password - Dariya</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f8fafc; padding: 40px 15px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 580px; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 18px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; overflow: hidden;">
          <!-- Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 32px 30px; text-align: center; border-bottom: 3px solid #124B41;">
              <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 700; letter-spacing: 0.5px;">Dariya</h1>
              <p style="margin: 6px 0 0; color: #94a3b8; font-size: 13px;">Management Portal &bull; Account Security</p>
            </td>
          </tr>
          
          <!-- Body Content -->
          <tr>
            <td style="padding: 36px 36px 28px;">
              <h2 style="margin: 0 0 16px; font-size: 20px; font-weight: 700; color: #0f172a;">Password Reset Request</h2>
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.6; color: #334155;">
                Hello <strong>${name}</strong>,
              </p>
              <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6; color: #334155;">
                We received a request to reset the password for your administrator account (<strong>${user?.email || ''}</strong>). Click the button below to set a new password:
              </p>
              
              <!-- Call to Action Button -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin: 28px 0;">
                <tr>
                  <td align="center">
                    <a href="${resetUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background-color: #124B41; color: #ffffff; text-decoration: none; padding: 14px 34px; font-size: 15px; font-weight: 600; border-radius: 8px; box-shadow: 0 4px 12px rgba(18, 75, 65, 0.35);">
                      Reset My Password &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 12px; font-size: 13px; color: #64748b; line-height: 1.5;">
                If the button above does not work, copy and paste this link into your browser:
              </p>
              <p style="margin: 0 0 24px; font-size: 12px; color: #124B41; word-break: break-all; background-color: #f1f5f9; padding: 10px 12px; border-radius: 6px; font-family: monospace;">
                ${resetUrl}
              </p>
              
              <div style="border-top: 1px solid #f1f5f9; padding-top: 20px; margin-top: 24px;">
                <p style="margin: 0 0 8px; font-size: 12.5px; color: #64748b; line-height: 1.5;">
                  &bull; This reset link will expire in <strong>24 hours</strong>.
                </p>
                <p style="margin: 0; font-size: 12.5px; color: #64748b; line-height: 1.5;">
                  &bull; If you did not request this password reset, you can safely ignore this email. Your current password remains unchanged.
                </p>
              </div>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 20px 36px; text-align: center; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                Dariya &bull; Platform Administration
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
        `
      },
    },
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'firstName',
          type: 'text',
          required: true,
          label: 'First Name',
          admin: {
            width: '50%',
            placeholder: 'e.g. John',
          },
        },
        {
          name: 'lastName',
          type: 'text',
          label: 'Last Name',
          admin: {
            width: '50%',
            placeholder: 'e.g. Doe',
          },
        },
      ],
    },
    {
      name: 'mobileNumber',
      type: 'text',
      label: 'Mobile Number',
      admin: {
        placeholder: 'e.g. +91 98765 43210',
        description: 'Primary contact or mobile number for this user.',
      },
    },
    {
      name: 'profileImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Profile Photo',
      admin: {
        description: 'Personal profile picture (JPG, PNG, max 2MB).',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'designation',
          type: 'text',
          label: 'Designation / Title',
          admin: {
            width: '50%',
            placeholder: 'e.g. Super Admin, Principal, Publisher, Admission Officer',
          },
        },
        {
          name: 'department',
          type: 'select',
          label: 'Department / Organization Unit',
          options: [
            { label: 'Administration', value: 'Administration' },
            { label: 'Academic & Curriculum', value: 'Academic & Curriculum' },
            { label: 'IT & Digital Systems', value: 'IT & Digital Systems' },
            { label: 'Admissions & Relations', value: 'Admissions & Relations' },
            { label: 'School Leadership & Management', value: 'School Leadership & Management' },
            { label: 'Operations & Facilities', value: 'Operations & Facilities' },
            { label: 'Student Welfare & Sports', value: 'Student Welfare & Sports' },
          ],
          defaultValue: 'Administration',
          admin: {
            width: '50%',
          },
        },
      ],
    },
    {
      name: 'aboutMe',
      type: 'textarea',
      label: 'About Me',
      admin: {
        placeholder: 'Brief professional bio or responsibilities...',
        description: 'Short introduction or summary of responsibilities.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'linkedinUrl',
          type: 'text',
          label: 'LinkedIn Profile URL',
          admin: {
            width: '50%',
            placeholder: 'https://linkedin.com/in/...',
          },
        },
        {
          name: 'twitterUrl',
          type: 'text',
          label: 'Twitter / X Profile URL',
          admin: {
            width: '50%',
            placeholder: 'https://x.com/...',
          },
        },
      ],
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'publisher',
      label: 'Role',
      options: [
        { label: 'Super Admin', value: 'admin' },
        { label: 'Publisher', value: 'publisher' },
        { label: 'Content Author', value: 'author' },
        { label: 'Admission Officer', value: 'admissions' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Determines permissions and access levels across the CMS.',
        components: {
          Cell: '@/components/admin/RoleCell#RoleCell',
        },
      },
      access: {
        update: isAdminFieldLevel,
      },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'active',
      label: 'Account Status',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Active users can log in and manage content. Inactive users are suspended.',
        components: {
          Cell: '@/components/admin/UserStatusCell#UserStatusCell',
        },
      },
      access: {
        update: isAdminFieldLevel,
      },
    },
    {
      name: 'actions',
      type: 'ui',
      label: 'Actions',
      admin: {
        position: 'sidebar',
        components: {
          Cell: '@/components/admin/UserRowActionsCell#UserRowActionsCell',
        },
        disableListColumn: false,
      },
    },
  ],
}

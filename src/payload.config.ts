import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { RolePermissions } from './collections/RolePermissions'
import { Pages } from './collections/Pages'
import { MenuGroups } from './collections/MenuGroups'
import { Header } from './globals/Header'
import { Footer } from './globals/Footer'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const plugins = []

if (process.env.AWS_S3_ACCESS_KEY && process.env.AWS_S3_BUCKET) {
  plugins.push(
    s3Storage({
      collections: {
        media: true,
      },
      bucket: process.env.AWS_S3_BUCKET || '',
      config: {
        credentials: {
          accessKeyId: process.env.AWS_S3_ACCESS_KEY || '',
          secretAccessKey: process.env.AWS_S3_KEY_SECRET || '',
        },
        region: process.env.AWS_S3_REGION || 'us-east-1',
        ...(process.env.AWS_S3_ENDPOINT ? { endpoint: process.env.AWS_S3_ENDPOINT } : {}),
        ...(process.env.AWS_S3_FORCE_PATH_STYLE === 'true' ? { forcePathStyle: true } : {}),
      },
    }),
  )
}

export default buildConfig({
  admin: {
    theme: 'light',
    suppressHydrationWarning: true,
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' - Dariya',
      icons: [
        {
          type: 'image/svg+xml',
          rel: 'icon',
          url: '/images/dariya-icon.svg',
        },
      ],
    },
    components: {
      actions: ['@/components/admin/AdminHeaderActions#AdminHeaderActions'],
      beforeDashboard: ['@/components/admin/AdminDashboardOverview#AdminDashboardOverview'],
      beforeNavLinks: ['@/components/admin/AdminSidebarHeader#AdminSidebarHeader'],
      graphics: {
        Logo: '@/components/admin/AdminLogo#AdminLogo',
        Icon: '@/components/admin/AdminLogo#AdminIcon',
      },
      views: {
        login: {
          Component: '@/components/admin/CustomLogin#CustomLogin',
        },
        forgot: {
          Component: '@/components/admin/CustomForgotPassword#CustomForgotPassword',
        },
        account: {
          Component: '@/components/admin/CustomAccountView#CustomAccountView',
        },
      },
    },
  },
  collections: [Pages, MenuGroups, Users, Media, RolePermissions],
  globals: [Header, Footer, SiteSettings],
  i18n: {
    translations: {
      en: {
        general: {
          noLabel: 'Unknown',
        },
      },
    },
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'dariya-payload-secret-key-2026-auth-users-settings',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    push: true,
  }),
  sharp,
  plugins,
})

import type { CollectionConfig } from 'payload'
import { revalidateLayout } from '../utils/revalidate'
import { canUploadMedia, canDeleteMedia, checkRole } from '../access/roles'
import { createdByField } from '../fields/createdBy'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Media',
    plural: 'Media',
  },
  admin: {
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'prefix', 'alt', 'createdBy', 'updatedAt'],
    pagination: {
      defaultLimit: 10,
    },
    description: 'Upload and manage images, documents, videos, and campus media assets.',
    hidden: ({ user }) => checkRole(user, ['admissions']),
    components: {
      beforeListTable: ['@/components/admin/MediaViewToggle#MediaViewToggle'],
      edit: {
        Upload: '@/components/admin/CustomMediaUpload#CustomMediaUpload',
      },
    },
  },
  access: {
    read: () => true,
    create: canUploadMedia,
    update: canUploadMedia,
    delete: canDeleteMedia,
  },
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        if (data) {
          if (!data.alt) {
            data.alt = data.filename ? data.filename.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ') : 'Media Asset'
          }

          // Auto-categorize target folder based on file MIME type and extension
          if (!data.prefix || data.prefix.trim() === '') {
            const mimeType = req?.file?.mimetype || (data as any)?.mimeType || ''
            const filename = req?.file?.name || data?.filename || ''

            const isVideoOrAudio =
              mimeType.startsWith('video/') ||
              mimeType.startsWith('audio/') ||
              /\.(mp4|mov|mp3|mob|mkv|avi|webm|wav|ogg|flv|wmv|m4v|3gp|m4a|aac|flac)$/i.test(filename)

            const isPhoto =
              mimeType.startsWith('image/') ||
              /\.(jpg|jpeg|png|webp|gif|svg|avif|ico|bmp|tiff)$/i.test(filename)

            if (isVideoOrAudio) {
              data.prefix = 'video'
            } else if (isPhoto) {
              data.prefix = 'photos'
            } else {
              data.prefix = 'documents'
            }
          }
        }
        return data
      },
    ],
    beforeChange: [
      ({ data, req }) => {
        if (data) {
          if (!data.prefix || data.prefix.trim() === '') {
            const mimeType = req?.file?.mimetype || (data as any)?.mimeType || ''
            const filename = req?.file?.name || data?.filename || ''

            const isVideoOrAudio =
              mimeType.startsWith('video/') ||
              mimeType.startsWith('audio/') ||
              /\.(mp4|mov|mp3|mob|mkv|avi|webm|wav|ogg|flv|wmv|m4v|3gp|m4a|aac|flac)$/i.test(filename)

            const isPhoto =
              mimeType.startsWith('image/') ||
              /\.(jpg|jpeg|png|webp|gif|svg|avif|ico|bmp|tiff)$/i.test(filename)

            if (isVideoOrAudio) {
              data.prefix = 'video'
            } else if (isPhoto) {
              data.prefix = 'photos'
            } else {
              data.prefix = 'documents'
            }
          }
        }
        return data
      },
    ],
    afterChange: [
      () => {
        revalidateLayout()
      },
    ],
    afterDelete: [
      () => {
        revalidateLayout()
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Aa  Alt Text',
      required: false,
      defaultValue: 'Media Asset',
      admin: {
        placeholder: 'e.g. Media Asset',
        description: 'This helps with accessibility and SEO.',
      },
    },
    {
      name: 'prefix',
      type: 'text',
      label: '📁  S3 Target Folder',
      admin: {
        position: 'sidebar',
        placeholder: 'photos / video / documents',
        description: 'Auto-categorized by file type into photos/ or video/ folders in S3.',
      },
    },
    createdByField,
  ],
  upload: true,
}

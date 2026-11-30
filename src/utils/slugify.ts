import type { CollectionBeforeValidateHook } from 'payload'

const MAX_AUTO_SLUG_LENGTH = 60

/**
 * Converts a title or raw path into a clean lowercase hyphenated URL slug.
 */
export function formatSlug(value: string, allowSlashes = false): string {
  const raw = (value || '').trim().toLowerCase()
  if (!raw) return ''

  if (allowSlashes) {
    return raw
      .split('/')
      .map((segment) =>
        segment
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, ''),
      )
      .filter(Boolean)
      .join('/')
  }

  return raw
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}

/**
 * Generates a concise URL slug from a title, truncating long titles cleanly on a word boundary.
 */
export function formatAutoSlug(title: string, maxLength = MAX_AUTO_SLUG_LENGTH): string {
  const full = formatSlug(title, false)
  if (!full || full.length <= maxLength) return full

  const sliced = full.slice(0, maxLength)
  const lastHyphen = sliced.lastIndexOf('-')
  if (lastHyphen > Math.floor(maxLength * 0.4)) {
    return sliced.slice(0, lastHyphen)
  }
  return sliced.replace(/-+$/g, '')
}

/**
 * Generates or normalizes `data.slug` from `data.title` before Payload runs validation.
 */
export const createAutoSlugHook =
  (allowSlashes = false): CollectionBeforeValidateHook =>
  ({ data, originalDoc }) => {
    if (!data) return data

    // Never modify or reformat an already-created document's slug unless emptied
    if (originalDoc?.slug && typeof data.slug === 'string' && data.slug.trim().length > 0) {
      return data
    }

    const slugProvided = typeof data.slug === 'string'
    const trimmedSlug = slugProvided ? data.slug.trim() : ''
    const titleSource = typeof data.title === 'string' ? data.title : originalDoc?.title

    if (slugProvided && trimmedSlug.length > 0) {
      data.slug = formatSlug(trimmedSlug, allowSlashes)
    } else if ((!originalDoc?.slug || (slugProvided && trimmedSlug.length === 0)) && titleSource) {
      data.slug = formatAutoSlug(String(titleSource))
    }

    return data
  }

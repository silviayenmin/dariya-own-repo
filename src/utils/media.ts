import type { Media } from '@/payload-types'

/**
 * Universal media URL resolver for Payload CMS.
 * Handles:
 * - String URLs (e.g. '/images/hero.png')
 * - Payload Media object with .url
 * - Payload Media object with .filename
 * - Optional fallback URL when media is missing
 */
export function resolveMediaUrl(
  media: number | Media | string | null | undefined | any,
  fallback: string,
): string
export function resolveMediaUrl(
  media: number | Media | string | null | undefined | any,
  fallback?: string | null,
): string | null
export function resolveMediaUrl(
  media: number | Media | string | null | undefined | any,
  fallback?: string | null,
): string | null {
  if (!media) return fallback ?? null
  if (typeof media === 'string' && media.trim()) return media
  if (typeof media === 'object') {
    if (media?.url) return media.url
    if (media?.filename) return `/media/${media.filename}`
  }
  return fallback ?? null
}

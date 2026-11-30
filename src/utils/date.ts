/**
 * Formats a Date object or date string into a consistent human-readable published date
 * (e.g. "November 11, 2026"). Preserves arbitrary non-parseable strings cleanly.
 */
export function formatPublishedDate(input?: Date | string | null): string {
  if (!input) {
    return new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    })
  }

  if (input instanceof Date) {
    if (isNaN(input.getTime())) return ''
    return input.toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    })
  }

  const trimmed = String(input).trim()
  if (!trimmed) return ''

  // Handle YYYY-MM-DD in local time to avoid timezone day-shift
  const isoDateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed)
  if (isoDateMatch) {
    const [, y, m, d] = isoDateMatch
    const localDate = new Date(Number(y), Number(m) - 1, Number(d))
    return localDate.toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    })
  }

  const parsed = new Date(trimmed)
  if (isNaN(parsed.getTime())) {
    return trimmed
  }

  return parsed.toLocaleDateString('en-US', {
    month: 'long',
    day: '2-digit',
    year: 'numeric',
  })
}

/**
 * Converts a stored display date string (e.g. "November 11, 2026") to YYYY-MM-DD for <input type="date">.
 */
export function toDateInputValue(input?: string | null): string {
  if (!input) return ''
  const trimmed = String(input).trim()
  if (!trimmed) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed

  const parsed = new Date(trimmed)
  if (isNaN(parsed.getTime())) return ''

  const y = parsed.getFullYear()
  const m = String(parsed.getMonth() + 1).padStart(2, '0')
  const d = String(parsed.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}


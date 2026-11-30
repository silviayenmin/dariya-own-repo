import { revalidatePath } from 'next/cache'

/**
 * On-demand Next.js cache revalidation helper for Payload CMS
 * Ensures updates made in Admin panel are instantly visible without waiting for ISR timer.
 */
export const revalidatePage = (slug?: string | null) => {
  try {
    if (!slug || slug === 'home') {
      revalidatePath('/')
    } else {
      revalidatePath(`/${slug}`)
      // Also revalidate root in case header/footer/breadcrumbs reference this page
      revalidatePath('/')
    }
    revalidatePath('/', 'layout')
  } catch (err) {
    // Gracefully handle environments without active Next.js request context (e.g. CLI migrations)
  }
}

export const revalidateLayout = () => {
  try {
    revalidatePath('/', 'layout')
  } catch (err) {
    // Gracefully handle environments without active Next.js request context
  }
}

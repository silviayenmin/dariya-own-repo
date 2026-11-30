export interface BreadcrumbItem {
  label: string
  url?: string
}

export const SLUG_MAP: Record<string, { label: string; fallbackUrl?: string }> = {
  // About Us
  'about-us': { label: 'About us', fallbackUrl: '/about-us/about-mount-zion' },
  about: { label: 'About us', fallbackUrl: '/about-us/about-mount-zion' },
  'about-mount-zion': { label: 'About Mountzion' },
  'about-mountzion': { label: 'About Mountzion' },
  'why-mount-zion': { label: 'Why Mountzion' },
  'why-mountzion': { label: 'Why Mountzion' },
  leadership: { label: 'Leadership' },

  // Academics
  academics: { label: 'Academics', fallbackUrl: '/academics/pre-kg' },
  'pre-kg': { label: 'Pre-KG' },
  prekg: { label: 'Pre-KG' },
  'junior-school': { label: 'Junior School' },
  'middle-school': { label: 'Middle School' },
  'high-school': { label: 'High School' },
  'higher-secondary': { label: 'Higher Secondary' },

  // Student Life
  'student-life': { label: 'Student Life', fallbackUrl: '/student-life/life-at-mount-zion' },
  'life-at-mount-zion': { label: 'Life at Mount Zion' },
  'life-at-mountzion': { label: 'Life at Mount Zion' },
  'extra-curricular-activities': { label: 'Extra Curricular Activities' },
  'extra-curricular': { label: 'Extra Curricular Activities' },
  'extracurricular-activities': { label: 'Extra Curricular Activities' },
  extracurricular: { label: 'Extra Curricular Activities' },

  // Campus & Facilities
  'campus-facilities': { label: 'Campus & Facilities', fallbackUrl: '/campus-facilities/overview' },
  'campus&facilities': { label: 'Campus & Facilities', fallbackUrl: '/campus-facilities/overview' },
  'campus-overview': { label: 'Campus & Facilities', fallbackUrl: '/campus-facilities/overview' },
  facilities: { label: 'Campus & Facilities', fallbackUrl: '/campus-facilities/overview' },
  overview: { label: 'Overview' },
  'smart-classrooms': { label: 'Smart Classrooms' },
  smartclassrooms: { label: 'Smart Classrooms' },

  // Admissions
  admissions: { label: 'Admissions' },
  admission: { label: 'Admissions' },

  // News & Events
  'news-events': { label: 'News & Events', fallbackUrl: '/news-events' },
  news: { label: 'News & Events', fallbackUrl: '/news-events' },
  'latest-news': { label: 'News & Events', fallbackUrl: '/news-events' },
  'news-and-events': { label: 'News & Events', fallbackUrl: '/news-events' },

  // Gallery
  gallery: { label: 'Gallery', fallbackUrl: '/gallery' },
  'photo-gallery': { label: 'Gallery', fallbackUrl: '/gallery' },

  // Alumni
  alumni: { label: 'Alumni' },

  // Contact
  contact: { label: 'Contact Us' },
  'contact-us': { label: 'Contact Us' },
}

export function formatSlugLabel(segment: string): string {
  const clean = segment.toLowerCase().trim()
  if (SLUG_MAP[clean]?.label) {
    return SLUG_MAP[clean].label
  }

  return segment
    .split('-')
    .map((word) => {
      const w = word.toLowerCase()
      if (w === 'kg') return 'KG'
      if (w === 'mountzion') return 'Mountzion'
      if (w === 'us') return 'us'
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    })
    .join(' ')
}

export function findMenuLabel(
  currentPath: string,
  segment: string,
  menuData?: { navItems?: any[]; quickLinks?: any[] },
): string | null {
  if (!menuData) return null

  const cleanPath = currentPath.toLowerCase().replace(/\/+$/, '') || '/'
  const cleanSeg = segment.toLowerCase().trim()

  const allItems: any[] = []

  if (Array.isArray(menuData.navItems)) {
    for (const item of menuData.navItems) {
      if (item) {
        allItems.push(item)
        if (Array.isArray(item.children)) {
          allItems.push(...item.children)
        }
      }
    }
  }

  if (Array.isArray(menuData.quickLinks)) {
    for (const item of menuData.quickLinks) {
      if (item) allItems.push(item)
    }
  }

  // 1. Try exact URL match
  const exactMatch = allItems.find((it) => {
    if (!it?.url || typeof it.url !== 'string') return false
    const norm = it.url.toLowerCase().replace(/\/+$/, '') || '/'
    return norm === cleanPath
  })
  if (exactMatch?.label && typeof exactMatch.label === 'string' && exactMatch.label.trim()) {
    return exactMatch.label.trim()
  }

  // 2. Try URL endsWith or segment match (e.g. /academics/pre-kg matching pre-kg)
  const segMatch = allItems.find((it) => {
    if (!it?.url || typeof it.url !== 'string') return false
    const norm = it.url.toLowerCase().replace(/\/+$/, '')
    return norm === `/${cleanSeg}` || norm.endsWith(`/${cleanSeg}`)
  })
  if (segMatch?.label && typeof segMatch.label === 'string' && segMatch.label.trim()) {
    return segMatch.label.trim()
  }

  // 3. Try matching top-level nav item by label slug (e.g. 'academics' matching 'Academics')
  const labelMatch = allItems.find((it) => {
    if (!it?.label || typeof it.label !== 'string') return false
    const labelSlug = it.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    return labelSlug === cleanSeg || it.label.toLowerCase().trim() === cleanSeg
  })
  if (labelMatch?.label && typeof labelMatch.label === 'string' && labelMatch.label.trim()) {
    return labelMatch.label.trim()
  }

  return null
}

export function getDynamicBreadcrumbs(
  slugParam: string[] | string,
  pageTitle?: string,
  menuData?: { navItems?: any[]; quickLinks?: any[] },
): BreadcrumbItem[] {
  const segments = Array.isArray(slugParam)
    ? slugParam.filter(Boolean)
    : (slugParam || '').split('/').filter(Boolean)

  if (segments.length === 0) {
    return [{ label: 'Home' }]
  }

  const items: BreadcrumbItem[] = [{ label: 'Home', url: '/' }]
  let currentPath = ''

  segments.forEach((seg, index) => {
    const isLast = index === segments.length - 1
    currentPath += `/${seg}`

    const mapped = SLUG_MAP[seg.toLowerCase()]
    const menuLabel = findMenuLabel(currentPath, seg, menuData)

    let label = isLast && pageTitle ? pageTitle : menuLabel || mapped?.label || formatSlugLabel(seg)

    if (isLast) {
      items.push({ label })
    } else {
      const url = mapped?.fallbackUrl || currentPath
      items.push({ label, url })
    }
  })

  return items
}

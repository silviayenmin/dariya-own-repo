import React from 'react'

export interface PartnerLogoDef {
  name: string
  svg: React.ReactNode
}

/**
 * 10 Symmetrical Partner Logos matching Figma artboard:
 * 1. circle
 * 2. Kyan
 * 3. logopsum
 * 4. logoipsum
 * 5. circle
 * 6. stari
 * 7. hexa
 * 8. acme
 * 9. amara
 * 10. circle
 */
export const PartnerLogos: PartnerLogoDef[] = [
  // 1. circle
  {
    name: 'circle',
    svg: (
      <svg className="h-5 sm:h-6 w-auto fill-current text-white" viewBox="0 0 90 24" fill="none">
        <circle cx="10" cy="12" r="7" stroke="currentColor" strokeWidth="2.4" fill="none" />
        <text x="24" y="17" fontFamily="var(--font-ubuntu), Ubuntu, sans-serif" fontSize="15" fontWeight="600">circle</text>
      </svg>
    ),
  },
  // 2. Kyan
  {
    name: 'Kyan',
    svg: (
      <svg className="h-5 sm:h-6 w-auto fill-current text-white" viewBox="0 0 85 24" fill="none">
        <path d="M4 12C4 8 7 5 11 5C11 9 8 12 4 12Z" fill="currentColor" opacity="0.9" />
        <path d="M4 12C4 16 7 19 11 19C11 15 8 12 4 12Z" fill="currentColor" opacity="0.7" />
        <circle cx="11" cy="12" r="2.5" fill="currentColor" />
        <text x="22" y="17" fontFamily="var(--font-ubuntu), Ubuntu, sans-serif" fontSize="15" fontWeight="600">Kyan</text>
      </svg>
    ),
  },
  // 3. logopsum
  {
    name: 'logopsum',
    svg: (
      <svg className="h-5 sm:h-6 w-auto fill-current text-white" viewBox="0 0 105 24" fill="none">
        <rect x="4" y="6" width="10" height="12" rx="4" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="9" cy="9.5" r="1.5" fill="currentColor" />
        <circle cx="9" cy="14.5" r="1.5" fill="currentColor" />
        <text x="20" y="17" fontFamily="var(--font-ubuntu), Ubuntu, sans-serif" fontSize="14" fontWeight="600">logopsum</text>
      </svg>
    ),
  },
  // 4. logoipsum
  {
    name: 'logoipsum',
    svg: (
      <svg className="h-5 sm:h-6 w-auto fill-current text-white" viewBox="0 0 110 24" fill="none">
        <path d="M4 5H10C14 5 17 8 17 12C17 16 14 19 10 19H4V5Z" fill="currentColor" />
        <circle cx="10.5" cy="12" r="3.5" fill="#09483E" />
        <text x="23" y="17" fontFamily="var(--font-ubuntu), Ubuntu, sans-serif" fontSize="14" fontWeight="700">logoipsum</text>
        <text x="96" y="11" fontFamily="var(--font-ubuntu), Ubuntu, sans-serif" fontSize="8" fontWeight="400">®</text>
      </svg>
    ),
  },
  // 5. circle
  {
    name: 'circle',
    svg: (
      <svg className="h-5 sm:h-6 w-auto fill-current text-white" viewBox="0 0 90 24" fill="none">
        <circle cx="10" cy="12" r="7" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <text x="24" y="17" fontFamily="var(--font-ubuntu), Ubuntu, sans-serif" fontSize="15" fontWeight="600">circle</text>
      </svg>
    ),
  },
  // 6. stari
  {
    name: 'stari',
    svg: (
      <svg className="h-5 sm:h-6 w-auto fill-current text-white" viewBox="0 0 85 24" fill="none">
        <path d="M10 4C10 8.5 12.5 11 17 11C12.5 11 10 13.5 10 18C10 13.5 7.5 11 3 11C7.5 11 10 8.5 10 4Z" fill="currentColor" />
        <text x="23" y="17" fontFamily="var(--font-ubuntu), Ubuntu, sans-serif" fontSize="15" fontWeight="700">stari</text>
      </svg>
    ),
  },
  // 7. hexa
  {
    name: 'hexa',
    svg: (
      <svg className="h-5 sm:h-6 w-auto fill-current text-white" viewBox="0 0 90 24" fill="none">
        <path d="M5 8C5 6.8 6 6 7.2 6.5L10 7.8C10.6 8.1 11.4 8.1 12 7.8L14.8 6.5C16 6 17 6.8 17 8V14C17 15.2 16 16 14.8 15.5L12 14.2C11.4 13.9 10.6 13.9 10 14.2L7.2 15.5C6 16 5 15.2 5 14V8Z" fill="currentColor" />
        <text x="23" y="17" fontFamily="var(--font-ubuntu), Ubuntu, sans-serif" fontSize="15" fontWeight="800">hexa</text>
      </svg>
    ),
  },
  // 8. acme
  {
    name: 'acme',
    svg: (
      <svg className="h-5 sm:h-6 w-auto fill-current text-white" viewBox="0 0 85 24" fill="none">
        <path d="M10 4L16 7.5V14.5L10 18L4 14.5V7.5L10 4Z" stroke="currentColor" strokeWidth="1.8" fill="none" />
        <path d="M10 4V18M4 7.5L16 14.5M16 7.5L4 14.5" stroke="currentColor" strokeWidth="1.2" />
        <text x="22" y="17" fontFamily="var(--font-ubuntu), Ubuntu, sans-serif" fontSize="15" fontWeight="600">acme</text>
      </svg>
    ),
  },
  // 9. amara
  {
    name: 'amara',
    svg: (
      <svg className="h-5 sm:h-6 w-auto fill-current text-white" viewBox="0 0 90 24" fill="none">
        <circle cx="10" cy="12" r="7" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="10" cy="12" r="3" fill="currentColor" />
        <text x="22" y="17" fontFamily="var(--font-ubuntu), Ubuntu, sans-serif" fontSize="15" fontWeight="700">amara</text>
      </svg>
    ),
  },
  // 10. circle
  {
    name: 'circle',
    svg: (
      <svg className="h-5 sm:h-6 w-auto fill-current text-white" viewBox="0 0 90 24" fill="none">
        <circle cx="10" cy="12" r="7" stroke="currentColor" strokeWidth="2.4" fill="none" />
        <text x="24" y="17" fontFamily="var(--font-ubuntu), Ubuntu, sans-serif" fontSize="15" fontWeight="600">circle</text>
      </svg>
    ),
  },
]

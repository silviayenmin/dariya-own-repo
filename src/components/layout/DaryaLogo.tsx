import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { resolveMediaUrl } from '@/utils/media'

export interface DaryaLogoProps {
  className?: string
  logoMedia?: any
  alt?: string
  priority?: boolean
}

export const DaryaLogo: React.FC<DaryaLogoProps> = ({
  className = '',
  logoMedia,
  alt = 'Darya',
  priority = true,
}) => {
  // 1. Resolve CMS uploaded logo from Admin (Header or SiteSettings)
  // 2. Seamlessly fallback to the exact design asset /images/darya-logo.png
  const logoSrc = resolveMediaUrl(logoMedia, '/images/darya-logo.png') || '/images/darya-logo.png'

  return (
    <Link
      href="/"
      className={`inline-flex items-center text-decoration-none transition-opacity hover:opacity-90 ${className}`}
      aria-label={alt}
    >
      <Image
        src={logoSrc}
        alt={alt}
        width={141}
        height={27}
        priority={priority}
        style={{
          width: '141px',
          height: '27.12px',
          objectFit: 'contain',
          opacity: 1,
        }}
        className="select-none"
      />
    </Link>
  )
}

export default DaryaLogo

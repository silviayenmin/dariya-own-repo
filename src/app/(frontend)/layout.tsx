import React from 'react'
import type { Metadata } from 'next'
import { Poppins, Ubuntu } from 'next/font/google'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { AOSInit } from '@/components/common/AOSInit'
import './styles.css'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
})

const ubuntu = Ubuntu({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-ubuntu',
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  let faviconUrl = '/images/dariya-icon.svg'
  let siteTitle = 'Darya - Restaurant Management & Financial P&L Platform'
  let siteDesc =
    'The profit & reconciliation command centre for Indian restaurants. Your true management P&L whenever you want to look.'
  let ogImageUrl = '/images/darya-logo.png'
  let canonicalUrl: string | undefined = undefined
  let googleVerification: string | undefined = undefined
  let robotsDirective = 'index, follow'
  let keywords: string[] | undefined = undefined

  try {
    const payload = await getPayload({ config })
    const siteSettings: any = await payload.findGlobal({ slug: 'site-settings', depth: 2 })
    if (siteSettings?.branding?.favicon?.url) {
      faviconUrl = siteSettings.branding.favicon.url
    }
    if (siteSettings?.seo?.defaultMetaTitle) {
      siteTitle = siteSettings.seo.defaultMetaTitle
    } else if (siteSettings?.general?.siteName) {
      siteTitle = `${siteSettings.general.siteName} - ${siteSettings.general.siteTagline || 'Restaurant Management & Financial P&L Platform'}`
    }
    if (siteSettings?.seo?.defaultMetaDescription) {
      siteDesc = siteSettings.seo.defaultMetaDescription
    } else if (siteSettings?.general?.siteDescription) {
      siteDesc = siteSettings.general.siteDescription
    }
    if (siteSettings?.seo?.defaultOgImage?.url) {
      ogImageUrl = siteSettings.seo.defaultOgImage.url
    } else if (siteSettings?.branding?.defaultOgImage?.url) {
      ogImageUrl = siteSettings.branding.defaultOgImage.url
    }
    if (siteSettings?.seo?.siteUrl) {
      canonicalUrl = siteSettings.seo.siteUrl
    }
    if (siteSettings?.seo?.googleVerification) {
      googleVerification = siteSettings.seo.googleVerification
    }
    if (siteSettings?.seo?.robotsDefault) {
      robotsDirective = siteSettings.seo.robotsDefault
    }
    if (siteSettings?.seo?.keywords) {
      keywords = siteSettings.seo.keywords.split(',').map((k: string) => k.trim())
    }
  } catch {
    // Fallback during initial boot
  }

  return {
    title: siteTitle,
    description: siteDesc,
    keywords,
    icons: [
      {
        url: faviconUrl,
      },
    ],
    metadataBase: canonicalUrl ? new URL(canonicalUrl) : undefined,
    openGraph: {
      title: siteTitle,
      description: siteDesc,
      images: [{ url: ogImageUrl }],
    },
    verification: googleVerification ? { google: googleVerification } : undefined,
    robots: {
      index: !robotsDirective.includes('noindex'),
      follow: !robotsDirective.includes('nofollow'),
    },
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  let headerData = null
  let footerData = null
  let siteSettingsData = null

  try {
    const payload = await getPayload({ config })
    const [headerRes, footerRes, siteSettingsRes] = await Promise.allSettled([
      payload.findGlobal({ slug: 'header', depth: 2 }),
      payload.findGlobal({ slug: 'footer', depth: 2 }),
      payload.findGlobal({ slug: 'site-settings', depth: 2 }),
    ])
    if (headerRes.status === 'fulfilled') headerData = headerRes.value
    if (footerRes.status === 'fulfilled') footerData = footerRes.value
    if (siteSettingsRes.status === 'fulfilled') siteSettingsData = siteSettingsRes.value

    // Auto-resolve Header Menu Group if stored as ID or unlinked
    if (headerData) {
      if (typeof headerData.menuGroup === 'number' || typeof headerData.menuGroup === 'string') {
        try {
          const mg = await payload.findByID({
            collection: 'menu-groups',
            id: headerData.menuGroup,
            depth: 2,
          })
          headerData.menuGroup = mg
        } catch {}
      } else if (!headerData.menuGroup || !headerData.menuGroup.menus) {
        try {
          const mg = await payload.find({
            collection: 'menu-groups',
            where: { slug: { in: ['header', 'header-navigation'] } },
            depth: 2,
            limit: 1,
          })
          if (mg.docs.length > 0) headerData.menuGroup = mg.docs[0]
        } catch {}
      }
    }

    // Auto-resolve Footer Menu Group if stored as ID or unlinked
    if (footerData) {
      if (typeof footerData.menuGroup === 'number' || typeof footerData.menuGroup === 'string') {
        try {
          const mg = await payload.findByID({
            collection: 'menu-groups',
            id: footerData.menuGroup,
            depth: 2,
          })
          footerData.menuGroup = mg
        } catch {}
      } else if (!footerData.menuGroup || !footerData.menuGroup.menus) {
        try {
          const mg = await payload.find({
            collection: 'menu-groups',
            where: { slug: { in: ['footer', 'footer-navigation'] } },
            depth: 2,
            limit: 1,
          })
          if (mg.docs.length > 0) footerData.menuGroup = mg.docs[0]
        } catch {}
      }
    }
  } catch (err) {
    // Graceful fallback during build or initial boot
  }

  return (
    <html lang="en" className={`${poppins.variable} ${ubuntu.variable}`}>
      <body className="bg-white text-[#252525] font-sans selection:bg-[#E2F1ED] selection:text-[#124B41]">
        <AOSInit />
        <Header headerData={headerData} siteSettings={siteSettingsData} />
        <main className="w-full">{children}</main>
        <Footer footerData={footerData} />
      </body>
    </html>
  )
}

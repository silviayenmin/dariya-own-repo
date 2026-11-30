import React from 'react'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { HeroSection } from '@/components/sections/HeroSection'
import { ComparisonSection } from '@/components/sections/ComparisonSection'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  let homePageDoc: any = null

  try {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'pages',
      where: {
        slug: {
          equals: 'home',
        },
      },
      limit: 1,
      depth: 2,
    })
    homePageDoc = res?.docs?.[0] || null
  } catch (err) {
    // Graceful fallback
  }

  // If a CMS Page with layout blocks is found, render its blocks dynamically!
  if (homePageDoc?.layout && Array.isArray(homePageDoc.layout) && homePageDoc.layout.length > 0) {
    return <RenderBlocks layout={homePageDoc.layout} />
  }

  // Render both Hero and Comparison sections as the fallback landing layout
  return (
    <main className="w-full min-h-screen bg-white">
      <HeroSection />
      <ComparisonSection />
    </main>
  )
}

import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'

export async function seedHomePage() {
  console.log('🌱 Checking / Seeding Home Page with Hero Section Block...')
  const payload = await getPayload({ config })

  const existingHomePages = await payload.find({
    collection: 'pages',
    where: {
      slug: {
        equals: 'home',
      },
    },
    limit: 1,
    depth: 0,
  })

  const heroBlockData = {
    blockType: 'hero' as const,
    headlineTeal: 'Run and manage',
    headlineDark: 'your restaurant',
    headlineItalic: 'seamlessly.',
    ctaText: 'See How It Works',
    ctaUrl: '#how-it-works',
    tabletAlt: 'Darya Restaurant Management POS & Orders System',
    description:
      'From orders and kitchen operations to inventory, workforce and financial performance, Darya connects every part of your restaurant business in one platform.',
    userCount: '2.3M+',
    userSubtext: 'Trusted to use by millions users over 140 countries',
    marqueeText: 'MANAGEMENT • ORGANIZE •',
    bannerHeading: 'Collaborating with industry leaders to\ntransform financial services.',
  }

  if (existingHomePages.totalDocs > 0) {
    const homeDoc = existingHomePages.docs[0]
    console.log(`ℹ️ Existing "Home" page found (ID: ${homeDoc.id}).`)

    const currentLayout = (homeDoc as any).layout || []
    const hasHeroBlock = currentLayout.some((b: any) => b.blockType === 'hero')

    if (!hasHeroBlock || currentLayout.length === 0) {
      console.log('Adding Hero Block to existing Home page layout...')
      await payload.update({
        collection: 'pages',
        id: homeDoc.id,
        data: {
          layout: [heroBlockData, ...currentLayout],
          _status: 'published',
        },
      })
      console.log('✅ Home page updated with Hero Section block!')
    } else {
      console.log('✅ Home page already has Hero Section block!')
    }
  } else {
    console.log('Creating new "Home" page with Hero Section block...')
    await payload.create({
      collection: 'pages',
      data: {
        title: 'Home',
        slug: 'home',
        _status: 'published',
        layout: [heroBlockData],
      },
    })
    console.log('✅ "Home" page created successfully with Hero Section block!')
  }
}

// If executed directly via CLI
if (process.argv[1]?.includes('seedHomePage')) {
  seedHomePage()
    .then(() => {
      console.log('🎉 Done!')
      process.exit(0)
    })
    .catch((err) => {
      console.error('❌ Error seeding Home Page:', err)
      process.exit(1)
    })
}

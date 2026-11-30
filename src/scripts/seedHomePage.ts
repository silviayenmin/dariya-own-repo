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

  const comparisonBlockData = {
    blockType: 'comparison' as const,
    badgeText: "Why it's different",
    headlineMain: 'Same raw data. A completely',
    headlineHighlight: 'different',
    headlineEnd: 'answer.',
    oldWaySubtitle: 'THE OLD WAY',
    oldWayTitle: 'What your accountant gives you',
    oldWayItems: [
      { text: 'One net figure, weeks after the month closes' },
      { text: 'No breakdown by dish, channel or outlet' },
      { text: 'Aggregator payouts never truly reconciled' },
      { text: 'Statutory view only food cost from purchases, not consumption' },
      { text: 'You wait for it on their schedule' },
    ],
    newWaySubtitle: 'THE DARYAOS WAY',
    newWayTitle: 'What DaryaOS gives you',
    newWayItems: [
      { text: 'A full management P&L, the moment you import' },
      { text: 'Sliced by dish, by channel, by outlet' },
      { text: 'Every Swiggy & Zomato payout matched, shortfalls flagged' },
      { text: 'True consumption-based food cost, with wastage exposed' },
      { text: 'Self-service: pull it whenever you want to look' },
    ],
  }

  if (existingHomePages.totalDocs > 0) {
    const homeDoc = existingHomePages.docs[0]
    console.log(`ℹ️ Existing "Home" page found (ID: ${homeDoc.id}).`)

    console.log('Updating Home page layout with Hero + Comparison Section blocks...')
    await payload.update({
      collection: 'pages',
      id: homeDoc.id,
      data: {
        layout: [heroBlockData, comparisonBlockData],
        _status: 'published',
      },
    })
    console.log('✅ Home page updated with Hero & Comparison blocks!')
  } else {
    console.log('Creating new "Home" page with Hero + Comparison Section blocks...')
    await payload.create({
      collection: 'pages',
      data: {
        title: 'Home',
        slug: 'home',
        _status: 'published',
        layout: [heroBlockData, comparisonBlockData],
      },
    })
    console.log('✅ "Home" page created successfully with Hero & Comparison blocks!')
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

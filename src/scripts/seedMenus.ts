import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'

export async function seedMenus() {
  console.log('🌱 Seeding Menu Groups for Header & Footer...')
  const payload = await getPayload({ config })

  // 1. Create or Update Header Navigation Menu Group
  const existingHeaderGroup = await payload.find({
    collection: 'menu-groups',
    where: {
      slug: {
        in: ['header', 'header-navigation'],
      },
    },
    limit: 1,
  })

  let headerGroupId: any = null

  const headerData = {
    title: 'Header Navigation',
    slug: 'header',
    description: 'Main website navigation bar links displayed in the header capsule.',
    _status: 'published' as const,
    menus: [
      {
        title: 'Main Navigation',
        menuKey: 'main-nav',
        items: [
          { label: 'Home', linkType: 'custom' as const, customUrl: '/', openInNewTab: false },
          { label: 'Features', linkType: 'custom' as const, customUrl: '/#features', openInNewTab: false },
          { label: 'Solutions', linkType: 'custom' as const, customUrl: '/#solutions', openInNewTab: false },
          { label: 'Pricing', linkType: 'custom' as const, customUrl: '/#pricing', openInNewTab: false },
          { label: 'Integrations', linkType: 'custom' as const, customUrl: '/#integrations', openInNewTab: false },
          { label: 'Resources', linkType: 'custom' as const, customUrl: '/#resources', openInNewTab: false },
          { label: 'About', linkType: 'custom' as const, customUrl: '/#about', openInNewTab: false },
        ],
      },
    ],
  }

  if (existingHeaderGroup.totalDocs > 0) {
    headerGroupId = existingHeaderGroup.docs[0].id
    console.log(`ℹ️ Header Menu Group already exists (ID: ${headerGroupId}). Updating...`)
    await payload.update({
      collection: 'menu-groups',
      id: headerGroupId,
      data: headerData,
    })
  } else {
    console.log('Creating Header Menu Group...')
    const created = await payload.create({
      collection: 'menu-groups',
      data: headerData,
    })
    headerGroupId = created.id
    console.log(`✅ Header Menu Group created (ID: ${headerGroupId})`)
  }

  // 2. Create or Update Footer Navigation Menu Group
  const existingFooterGroup = await payload.find({
    collection: 'menu-groups',
    where: {
      slug: {
        in: ['footer', 'footer-navigation'],
      },
    },
    limit: 1,
  })

  let footerGroupId: any = null

  const footerData = {
    title: 'Footer Navigation',
    slug: 'footer',
    description: 'Footer column links (Product, Solutions, Resources) displayed across the website footer.',
    _status: 'published' as const,
    menus: [
      {
        title: 'Product',
        menuKey: 'product',
        items: [
          { label: 'Features', linkType: 'custom' as const, customUrl: '/#features', openInNewTab: false },
          { label: 'How it works', linkType: 'custom' as const, customUrl: '/#how-it-works', openInNewTab: false },
          { label: 'Food Safety', linkType: 'custom' as const, customUrl: '/#food-safety', openInNewTab: false },
          { label: 'Training', linkType: 'custom' as const, customUrl: '/#training', openInNewTab: false },
          { label: 'Pricing', linkType: 'custom' as const, customUrl: '/#pricing', openInNewTab: false },
        ],
      },
      {
        title: 'Solutions',
        menuKey: 'solutions',
        items: [
          { label: 'Single outlets', linkType: 'custom' as const, customUrl: '/#single-outlets', openInNewTab: false },
          { label: 'Small chains', linkType: 'custom' as const, customUrl: '/#small-chains', openInNewTab: false },
          { label: 'Cloud Kitchens', linkType: 'custom' as const, customUrl: '/#cloud-kitchens', openInNewTab: false },
          { label: 'Caterers', linkType: 'custom' as const, customUrl: '/#caterers', openInNewTab: false },
        ],
      },
      {
        title: 'Resources',
        menuKey: 'resources',
        items: [
          { label: 'About Us', linkType: 'custom' as const, customUrl: '/#about', openInNewTab: false },
          { label: 'Contact Us', linkType: 'custom' as const, customUrl: '/contact', openInNewTab: false },
          { label: 'Security', linkType: 'custom' as const, customUrl: '/#security', openInNewTab: false },
          { label: 'Careers', linkType: 'custom' as const, customUrl: '/#careers', openInNewTab: false },
        ],
      },
    ],
  }

  if (existingFooterGroup.totalDocs > 0) {
    footerGroupId = existingFooterGroup.docs[0].id
    console.log(`ℹ️ Footer Menu Group already exists (ID: ${footerGroupId}). Updating...`)
    await payload.update({
      collection: 'menu-groups',
      id: footerGroupId,
      data: footerData,
    })
  } else {
    console.log('Creating Footer Menu Group...')
    const created = await payload.create({
      collection: 'menu-groups',
      data: footerData,
    })
    footerGroupId = created.id
    console.log(`✅ Footer Menu Group created (ID: ${footerGroupId})`)
  }

  // 3. Link Header Global to Header Menu Group
  try {
    await payload.updateGlobal({
      slug: 'header',
      data: {
        menuGroup: headerGroupId,
        _status: 'published',
      },
    })
    console.log('✅ Header Global linked to Header Navigation Menu Group')
  } catch (err: any) {
    console.error('Error linking Header Global:', err.message)
  }

  // 4. Link Footer Global to Footer Menu Group
  try {
    await payload.updateGlobal({
      slug: 'footer',
      data: {
        menuGroup: footerGroupId,
        _status: 'published',
      },
    })
    console.log('✅ Footer Global linked to Footer Navigation Menu Group')
  } catch (err: any) {
    console.error('Error linking Footer Global:', err.message)
  }

  console.log('🎉 Menu Groups & Globals seeding completed successfully!')
}

if (process.argv[1]?.includes('seedMenus')) {
  seedMenus()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err)
      process.exit(1)
    })
}

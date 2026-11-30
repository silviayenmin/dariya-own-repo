import { execSync } from 'child_process'
import path from 'path'

const steps = [
  { name: '1. Default Role Permissions', script: 'seedRoles.ts' },
  { name: '2. Super Admin Account', script: 'resetAdminPassword.ts' },
  { name: '3. Header & Footer Menu Groups', script: 'seedMenus.ts' },
  { name: '4. Home Page & Hero Section Block', script: 'seedHomePage.ts' },
]

async function runAllSeeds() {
  const startTime = Date.now()
  console.log('====================================================')
  console.log('🌱 Starting Seeding for Dariya CMS')
  console.log('====================================================\n')

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i]
    console.log(`\n----------------------------------------------------`)
    console.log(`▶ Step ${step.name}...`)
    console.log(`----------------------------------------------------`)

    const scriptPath = path.resolve(process.cwd(), 'src/scripts', step.script)
    try {
      execSync(`npx tsx "${scriptPath}"`, {
        stdio: 'inherit',
        env: { ...process.env },
      })
      console.log(`✅ Step completed: ${step.name}`)
    } catch (error: any) {
      console.error(`❌ Step failed: ${step.name}`)
      console.error(error?.message || error)
      process.exit(1)
    }
  }

  const durationSec = Math.round((Date.now() - startTime) / 1000)
  console.log('\n====================================================')
  console.log(`🎉 Master Seeding Completed Successfully in ${durationSec}s!`)
  console.log('====================================================')
}

runAllSeeds()

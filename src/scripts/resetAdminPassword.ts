import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'

async function resetPassword() {
  try {
    const payloadConfig = await config
    const payload = await getPayload({ config: payloadConfig })

    const email = 'admin@gmail.com'
    const newPassword = 'admin'

    const existingUsers = await payload.find({
      collection: 'users',
      where: {
        email: {
          equals: email,
        },
      },
    })

    if (existingUsers.docs.length > 0) {
      const user = existingUsers.docs[0]
      await payload.update({
        collection: 'users',
        id: user.id,
        data: {
          firstName: (user as any).firstName || 'Super',
          lastName: (user as any).lastName || 'Admin',
          role: 'admin',
          status: 'active',
          password: newPassword,
        } as any,
      })
      console.log(`✅ Password successfully reset for ${email}!`)
      console.log(`🔑 New Password: ${newPassword}`)
    } else {
      await payload.create({
        collection: 'users',
        data: {
          firstName: 'Super',
          lastName: 'Admin',
          email,
          password: newPassword,
          role: 'admin',
          status: 'active',
        } as any,
      })
      console.log(`✅ Created new admin user: ${email}`)
      console.log(`🔑 Password: ${newPassword}`)
    }

    process.exit(0)
  } catch (err) {
    console.error('❌ Failed to reset password:', err)
    process.exit(1)
  }
}

resetPassword()

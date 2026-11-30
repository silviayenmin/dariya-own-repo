import React from 'react'
import type { AdminViewServerProps } from 'payload'
import { CustomAccountClient } from './CustomAccountClient'

export const CustomAccountView: React.FC<AdminViewServerProps> = async (props) => {
  const { initPageResult } = props || {}
  const { req } = initPageResult || {}
  const { user, payload } = req || {}

  let initialUser = user
  if (user?.id && payload) {
    try {
      const fullUser = await payload.findByID({
        collection: 'users',
        id: user.id,
        depth: 2,
        overrideAccess: true,
      })
      if (fullUser) {
        initialUser = fullUser
      }
    } catch (e) {
      console.warn('[CustomAccountView] Failed to fetch full user:', e)
    }
  }

  return <CustomAccountClient initialUser={initialUser} />
}

export default CustomAccountView


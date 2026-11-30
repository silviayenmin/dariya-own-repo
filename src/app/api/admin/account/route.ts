import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { headers } from 'next/headers'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(req: Request) {
  try {
    const payload = await getPayload({ config: await configPromise })
    const headersList = await headers()
    let { user: currentUser } = await payload.auth({ headers: req.headers })
    if (!currentUser) {
      const authRes = await payload.auth({ headers: headersList })
      currentUser = authRes.user
    }

    if (!currentUser) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const userDoc = await payload.findByID({
      collection: 'users',
      id: currentUser.id,
      depth: 2,
      overrideAccess: true,
    })

    if (!userDoc) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      user: userDoc,
    })
  } catch (error: any) {
    console.error('[Get Account Error]:', error)
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to fetch account details' },
      { status: 500 },
    )
  }
}

export async function PATCH(req: Request) {
  try {
    const payload = await getPayload({ config: await configPromise })
    const headersList = await headers()
    let { user: currentUser } = await payload.auth({ headers: req.headers })
    if (!currentUser) {
      const authRes = await payload.auth({ headers: headersList })
      currentUser = authRes.user
    }

    if (!currentUser) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json().catch(() => ({}))
    const {
      firstName,
      lastName,
      mobileNumber,
      designation,
      department,
      aboutMe,
      linkedinUrl,
      twitterUrl,
    } = body

    const updateData: Record<string, any> = {}

    if (typeof firstName === 'string') updateData.firstName = firstName.trim()
    if (typeof lastName === 'string') updateData.lastName = lastName.trim()
    if (typeof mobileNumber === 'string') updateData.mobileNumber = mobileNumber.trim()
    if (typeof designation === 'string') updateData.designation = designation.trim()
    if (typeof department === 'string') updateData.department = department.trim()
    if (typeof aboutMe === 'string') updateData.aboutMe = aboutMe.trim()
    if (typeof linkedinUrl === 'string') updateData.linkedinUrl = linkedinUrl.trim()
    if (typeof twitterUrl === 'string') updateData.twitterUrl = twitterUrl.trim()

    const updatedUser = await payload.update({
      collection: 'users',
      id: currentUser.id,
      data: updateData,
      overrideAccess: true,
    })

    return NextResponse.json({
      success: true,
      message: 'Account profile updated successfully.',
      user: updatedUser,
    })
  } catch (error: any) {
    console.error('[Update Account Error]:', error)
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to update account profile' },
      { status: 500 },
    )
  }
}


import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'
import { headers } from 'next/headers'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function POST(req: Request) {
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

    const formData = await req.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No image file uploaded.' },
        { status: 400 },
      )
    }

    // Validate MIME type (JPG, PNG, WebP)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid file format. Please upload a JPG or PNG image.',
        },
        { status: 400 },
      )
    }

    // Validate size (Max 2MB)
    const MAX_SIZE = 2 * 1024 * 1024 // 2MB
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: 'Image exceeds maximum allowable size of 2MB.',
        },
        { status: 400 },
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const filename = `avatar-${currentUser.id}-${Date.now()}.${file.name.split('.').pop() || 'png'}`

    // Create media document in Payload
    const mediaDoc = await payload.create({
      collection: 'media',
      data: {
        alt: `${currentUser.email}'s Profile Photo`,
        prefix: 'avatars',
      } as any,
      file: {
        data: buffer,
        mimetype: file.type,
        name: filename,
        size: file.size,
      },
      overrideAccess: true,
    })

    // Associate media with user profile
    await payload.update({
      collection: 'users',
      id: currentUser.id,
      data: {
        profileImage: mediaDoc.id,
      } as any,
      overrideAccess: true,
    })

    return NextResponse.json({
      success: true,
      message: 'Profile photo updated successfully.',
      avatarUrl: mediaDoc.url,
      mediaId: mediaDoc.id,
    })
  } catch (error: any) {
    console.error('[Upload Avatar Error]:', error)
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to upload profile picture.' },
      { status: 500 },
    )
  }
}

export async function DELETE(req: Request) {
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
      overrideAccess: true,
    })

    const existingImgId =
      typeof (userDoc as any)?.profileImage === 'object'
        ? (userDoc as any)?.profileImage?.id
        : (userDoc as any)?.profileImage

    if (existingImgId) {
      try {
        await payload.delete({
          collection: 'media',
          id: existingImgId,
          overrideAccess: true,
        })
      } catch (e) {
        console.warn('Could not delete old avatar media record:', e)
      }
    }

    await payload.update({
      collection: 'users',
      id: currentUser.id,
      data: {
        profileImage: null,
      } as any,
      overrideAccess: true,
    })

    return NextResponse.json({
      success: true,
      message: 'Profile photo removed.',
    })
  } catch (error: any) {
    console.error('[Delete Avatar Error]:', error)
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to delete avatar.' },
      { status: 500 },
    )
  }
}

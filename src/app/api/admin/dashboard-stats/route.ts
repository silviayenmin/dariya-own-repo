import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@/payload.config'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET() {
  try {
    const payload = await getPayload({ config: await configPromise })

    const [mediaRes, usersRes, mediaDocsRes] = await Promise.all([
      payload.count({ collection: 'media' }).catch(() => ({ totalDocs: 0 })),
      payload.count({ collection: 'users' }).catch(() => ({ totalDocs: 0 })),
      payload
        .find({
          collection: 'media',
          limit: 500,
          depth: 0,
          sort: '-createdAt',
        })
        .catch(() => ({ docs: [], totalDocs: 0 })),
    ])

    const pagesRes = { totalDocs: 0 }
    const newsRes = { totalDocs: 0 }
    const galleriesRes = { totalDocs: 0 }

    const totalCount = mediaRes.totalDocs ?? 0

    // Dynamic classification of uploaded media items
    let imageCount = 0
    let videoCount = 0
    let pdfCount = 0
    let otherCount = 0
    let totalBytes = 0
    let imageBytes = 0
    let videoBytes = 0
    let pdfBytes = 0
    let otherBytes = 0

    const classifyDoc = (doc: any): 'image' | 'video' | 'pdf' | 'other' => {
      const mime = (doc?.mimeType || '').toLowerCase()
      const name = (doc?.filename || '').toLowerCase()
      const prefix = (doc?.prefix || '').toLowerCase()

      if (
        mime.startsWith('image/') ||
        prefix === 'images' ||
        /\.(jpg|jpeg|png|webp|gif|svg|avif|bmp|ico|tiff)$/i.test(name)
      ) {
        return 'image'
      }
      if (
        mime.startsWith('video/') ||
        prefix === 'videos' ||
        /\.(mp4|webm|ogg|mov|mkv|avi|flv|wmv|m4v|3gp|m4a)$/i.test(name)
      ) {
        return 'video'
      }
      if (mime === 'application/pdf' || name.endsWith('.pdf')) {
        return 'pdf'
      }
      return 'other'
    }

    const docs = Array.isArray(mediaDocsRes.docs) ? mediaDocsRes.docs : []

    for (const doc of docs as any[]) {
      const type = classifyDoc(doc)
      const size = Number(doc?.filesize) || 0
      totalBytes += size

      if (type === 'image') {
        imageCount++
        imageBytes += size
      } else if (type === 'video') {
        videoCount++
        videoBytes += size
      } else if (type === 'pdf') {
        pdfCount++
        pdfBytes += size
      } else {
        otherCount++
        otherBytes += size
      }
    }

    // If totalDocs exceeds fetched limit, fall back to proportion or maintain counted sums
    const effectiveTotal = Math.max(totalCount, docs.length)

    const imagesPercent = effectiveTotal > 0 ? Math.round((imageCount / effectiveTotal) * 100) : 0
    const videosPercent = effectiveTotal > 0 ? Math.round((videoCount / effectiveTotal) * 100) : 0
    const pdfsPercent = effectiveTotal > 0 ? Math.round((pdfCount / effectiveTotal) * 100) : 0
    const othersPercent = effectiveTotal > 0 ? Math.max(0, 100 - imagesPercent - videosPercent - pdfsPercent) : 0

    const formatBytes = (bytes: number): string => {
      if (!bytes || bytes <= 0) return '0 B'
      const k = 1024
      const sizes = ['B', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i] || 'MB'}`
    }

    // Top recent media assets (up to 5)
    const recentAssets = docs.slice(0, 5).map((doc: any) => ({
      id: doc.id,
      filename: doc.filename || 'media-asset',
      mimeType: doc.mimeType || '',
      filesize: doc.filesize || 0,
      type: classifyDoc(doc),
      url: doc.url || '',
      createdAt: doc.createdAt || '',
    }))

    return NextResponse.json({
      success: true,
      stats: {
        pages: pagesRes.totalDocs,
        media: effectiveTotal,
        users: usersRes.totalDocs,
        news: newsRes.totalDocs,
        galleries: galleriesRes.totalDocs,
        isLive: true,
        mediaBreakdown: {
          totalCount: effectiveTotal,
          totalBytes,
          totalFormattedSize: formatBytes(totalBytes),
          images: {
            count: imageCount,
            percent: imagesPercent,
            bytes: imageBytes,
          },
          videos: {
            count: videoCount,
            percent: videosPercent,
            bytes: videoBytes,
          },
          pdfs: {
            count: pdfCount,
            percent: pdfsPercent,
            bytes: pdfBytes,
          },
          others: {
            count: otherCount,
            percent: othersPercent,
            bytes: otherBytes,
          },
          recentAssets,
        },
      },
    })
  } catch (error: any) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'Failed to fetch dashboard stats',
        stats: {
          pages: 0,
          media: 0,
          users: 0,
          news: 0,
          galleries: 0,
          isLive: false,
          mediaBreakdown: {
            totalCount: 0,
            totalBytes: 0,
            totalFormattedSize: '0 B',
            images: { count: 0, percent: 0, bytes: 0 },
            videos: { count: 0, percent: 0, bytes: 0 },
            pdfs: { count: 0, percent: 0, bytes: 0 },
            others: { count: 0, percent: 0, bytes: 0 },
            recentAssets: [],
          },
        },
      },
      { status: 500 }
    )
  }
}

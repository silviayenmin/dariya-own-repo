import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { url } = body

    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'A valid URL is required.' }, { status: 400 })
    }

    // Basic URL validation
    let parsedUrl: URL
    try {
      parsedUrl = new URL(url)
      if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
        return NextResponse.json({ error: 'Only http:// and https:// URLs are supported.' }, { status: 400 })
      }
    } catch {
      return NextResponse.json({ error: 'Invalid URL format.' }, { status: 400 })
    }

    // Fetch the remote asset
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: '*/*',
      },
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to download file from URL (HTTP ${response.status} ${response.statusText}).` },
        { status: 502 }
      )
    }

    const contentType = response.headers.get('content-type') || 'application/octet-stream'
    const arrayBuffer = await response.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Check size limit (100MB)
    const MAX_SIZE = 100 * 1024 * 1024
    if (buffer.length > MAX_SIZE) {
      return NextResponse.json({ error: 'File size exceeds 100MB limit.' }, { status: 413 })
    }

    // Extract filename from URL pathname
    let pathname = parsedUrl.pathname
    let rawFilename = pathname.split('/').pop() || ''
    rawFilename = decodeURIComponent(rawFilename.split('?')[0])

    // Extension fallback based on content type
    const mimeExtensions: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/gif': '.gif',
      'image/svg+xml': '.svg',
      'video/mp4': '.mp4',
      'video/webm': '.webm',
      'video/quicktime': '.mov',
      'application/pdf': '.pdf',
    }

    let extension = ''
    const match = rawFilename.match(/\.[0-9a-z]+$/i)
    if (match) {
      extension = match[0]
    } else {
      extension = mimeExtensions[contentType.toLowerCase()] || ''
      if (!rawFilename) {
        rawFilename = `media_${Date.now()}`
      }
      rawFilename = `${rawFilename}${extension}`
    }

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': buffer.length.toString(),
        'X-Filename': encodeURIComponent(rawFilename),
        'X-Content-Type': contentType,
      },
    })
  } catch (error: any) {
    console.error('Fetch media URL error:', error)
    return NextResponse.json({ error: error.message || 'Failed to fetch media from URL.' }, { status: 500 })
  }
}

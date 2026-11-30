'use client'

import React, { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Skeleton, SkeletonImage, SkeletonCard, SkeletonRow } from '@/components/ui/Skeleton'

interface MediaDoc {
  id: string | number
  filename?: string
  alt?: string
  mimeType?: string
  filesize?: number
  width?: number
  height?: number
  url?: string
  thumbnailURL?: string
  createdAt?: string
  updatedAt?: string
}

export const MediaViewToggle: React.FC = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const containerRef = React.useRef<HTMLDivElement>(null)
  const debounceRef = React.useRef<NodeJS.Timeout | null>(null)

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [mediaDocs, setMediaDocs] = useState<MediaDoc[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false)
  const [copiedId, setCopiedId] = useState<string | number | null>(null)
  const [searchTerm, setSearchTerm] = useState<string>('')
  const [pagination, setPagination] = useState<{
    page: number
    totalPages: number
    totalDocs: number
    limit: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }>({
    page: 1,
    totalPages: 1,
    totalDocs: 0,
    limit: 10,
    hasNextPage: false,
    hasPrevPage: false,
  })

  // Check if MediaViewToggle is currently rendered inside a selection drawer/modal
  const isDrawerContext = (): boolean => {
    if (typeof window === 'undefined') return false
    if (containerRef.current?.closest('.list-drawer, .drawer, [class*="drawer"], [role="dialog"], .modal')) {
      return true
    }
    if (document.querySelector('.list-drawer, .drawer--is-open')) {
      return true
    }
    const path = window.location.pathname.replace(/\/+$/, '')
    if (!path.endsWith('/admin/collections/media')) {
      return true
    }
    return false
  }

  // Initialize view mode from localStorage or default to 'grid'
  useEffect(() => {
    try {
      const saved = localStorage.getItem('payload-media-view-mode')
      if (saved === 'list' || saved === 'grid') {
        setViewMode(saved)
      } else {
        setViewMode('grid')
      }
    } catch {
      setViewMode('grid')
    }
  }, [])

  // Fetch media documents from API in sets of 10 for blazing fast image load
  const fetchMedia = async (searchOverride?: string, forceLoading = false) => {
    try {
      if (forceLoading || mediaDocs.length === 0) {
        setIsLoading(true)
      }
      const page = searchParams.get('page') || '1'
      const limit = searchParams.get('limit') || '10'
      const sort = searchParams.get('sort') || '-createdAt'
      
      const rawSearch = searchOverride !== undefined
        ? searchOverride
        : (searchParams.get('where[filename][like]') || searchParams.get('where[or][0][filename][like]') || searchParams.get('search') || searchTerm || '')
      const cleanSearch = (rawSearch || '').trim()

      let apiUrl = `/api/media?limit=${limit}&page=${page}&sort=${sort}&depth=0`
      if (cleanSearch) {
        apiUrl += `&where[or][0][filename][like]=${encodeURIComponent(cleanSearch)}&where[or][1][alt][like]=${encodeURIComponent(cleanSearch)}`
      }

      const res = await fetch(apiUrl)
      if (res.ok) {
        const json = await res.json()
        if (json && Array.isArray(json.docs)) {
          setMediaDocs(json.docs)
          setPagination({
            page: json.page || Number(page) || 1,
            totalPages: json.totalPages || 1,
            totalDocs: json.totalDocs ?? json.docs.length,
            limit: json.limit || Number(limit) || 10,
            hasNextPage: Boolean(json.hasNextPage),
            hasPrevPage: Boolean(json.hasPrevPage),
          })
        }
      }
    } catch (err) {
      console.warn('Could not fetch media items for grid view:', err)
    } finally {
      setIsLoading(false)
    }
  }

  // Handle refresh button click with guaranteed smooth 360-degree rotation animation
  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await fetchMedia(searchTerm.trim(), true)
      router.refresh()
    } finally {
      setTimeout(() => {
        setIsRefreshing(false)
      }, 750)
    }
  }

  useEffect(() => {
    fetchMedia()
  }, [searchParams])

  // Instant real-time 0ms search sync with Payload's native search bar at top of collection
  useEffect(() => {
    const parentScope = containerRef.current?.closest('.collection-list, .list-drawer, .drawer') || document

    const getTopSearchInput = () => {
      return parentScope.querySelector<HTMLInputElement>(
        '.search-bar input, .search-filter input, input.search-filter__input, .list-controls input[type="text"]'
      )
    }

    const applyListRowFilters = (term: string) => {
      const clean = term.trim().toLowerCase()
      const words = clean.split(/\s+/).filter(Boolean)
      const rows = parentScope.querySelectorAll<HTMLTableRowElement>('.table tbody tr, table tbody tr')

      rows.forEach((row) => {
        if (words.length === 0) {
          row.style.removeProperty('display')
          return
        }
        const text = (row.textContent || '').toLowerCase()
        const isMatch = words.every((w) => text.includes(w))
        if (isMatch) {
          row.style.removeProperty('display')
        } else {
          row.style.setProperty('display', 'none', 'important')
        }
      })
    }

    const handleTopInput = (e: Event) => {
      const target = e.target as HTMLInputElement
      const val = target.value || ''
      setSearchTerm(val)
      applyListRowFilters(val)

      // Debounce 350ms to automatically query entire 462 docs from database without needing Enter key
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
      debounceRef.current = setTimeout(() => {
        fetchMedia(val.trim(), false)
      }, 350)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        if (debounceRef.current) {
          clearTimeout(debounceRef.current)
        }
        const target = e.target as HTMLInputElement
        fetchMedia((target.value || '').trim(), true)
      }
    }

    const events = ['input', 'change', 'search', 'keyup']

    const attachListener = () => {
      const topInput = getTopSearchInput()
      if (topInput && !topInput.dataset.mzAttached) {
        topInput.dataset.mzAttached = 'true'
        events.forEach((ev) => topInput.addEventListener(ev, handleTopInput))
        topInput.addEventListener('keydown', handleKeyDown as any)

        if (topInput.value && !searchTerm) {
          setSearchTerm(topInput.value)
          applyListRowFilters(topInput.value)
        }
      }
    }

    attachListener()

    const observer = new MutationObserver(() => {
      attachListener()
      if (searchTerm.trim()) {
        applyListRowFilters(searchTerm)
      }
    })

    const listControls = parentScope.querySelector('.list-controls, .list-header, .table') || parentScope
    observer.observe(listControls, { childList: true, subtree: true })

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
      const topInput = getTopSearchInput()
      if (topInput) {
        events.forEach((ev) => topInput.removeEventListener(ev, handleTopInput))
        topInput.removeEventListener('keydown', handleKeyDown as any)
        delete topInput.dataset.mzAttached
      }
      observer.disconnect()
    }
  }, [viewMode, searchTerm])

  // Real-time DOM filtering for List View rows whenever viewMode, searchTerm, or mediaDocs change
  useEffect(() => {
    if (viewMode === 'list') {
      const parentScope = containerRef.current?.closest('.collection-list, .list-drawer, .drawer') || document
      const clean = searchTerm.trim().toLowerCase()
      const words = clean.split(/\s+/).filter(Boolean)
      const rows = parentScope.querySelectorAll<HTMLTableRowElement>('.table tbody tr, table tbody tr')

      rows.forEach((row) => {
        if (words.length === 0) {
          row.style.removeProperty('display')
          return
        }
        const text = (row.textContent || '').toLowerCase()
        const isMatch = words.every((w) => text.includes(w))
        if (isMatch) {
          row.style.removeProperty('display')
        } else {
          row.style.setProperty('display', 'none', 'important')
        }
      })
    }
  }, [viewMode, searchTerm, mediaDocs])

  // Toggle table visibility when switching between Grid and List
  useEffect(() => {
    const parentScope = containerRef.current?.closest('.collection-list, .list-drawer, .drawer') || document
    const listTable = parentScope.querySelector('.table') as HTMLElement
    if (listTable) {
      if (viewMode === 'grid') {
        listTable.style.setProperty('display', 'none', 'important')
      } else {
        listTable.style.removeProperty('display')
      }
    }
    return () => {
      if (listTable) {
        listTable.style.removeProperty('display')
      }
    }
  }, [viewMode, mediaDocs])

  // Enhance List View thumbnails with Skeleton loader while images download
  useEffect(() => {
    if (viewMode !== 'list') return

    const parentScope = containerRef.current?.closest('.collection-list, .list-drawer, .drawer') || document

    const attachThumbSkeletons = () => {
      const thumbs = parentScope.querySelectorAll<HTMLElement>('.file__thumbnail, .thumbnail, .cell-filename .file')
      thumbs.forEach((thumb) => {
        const img = thumb.querySelector('img') as HTMLImageElement | null
        if (!img) return

        if (img.complete && img.naturalWidth > 0) {
          thumb.classList.remove('mz-thumb-loading')
          thumb.classList.add('mz-thumb-loaded')
        } else {
          thumb.classList.add('mz-thumb-loading')
          const handleLoad = () => {
            thumb.classList.remove('mz-thumb-loading')
            thumb.classList.add('mz-thumb-loaded')
            img.removeEventListener('load', handleLoad)
          }
          const handleError = () => {
            thumb.classList.remove('mz-thumb-loading')
            thumb.classList.add('mz-thumb-error')
            img.removeEventListener('error', handleError)
          }
          img.addEventListener('load', handleLoad)
          img.addEventListener('error', handleError)
        }
      })
    }

    attachThumbSkeletons()

    const observer = new MutationObserver(() => {
      attachThumbSkeletons()
    })

    const listTable = parentScope.querySelector('.table')
    if (listTable) {
      observer.observe(listTable, { childList: true, subtree: true })
    }

    return () => {
      observer.disconnect()
    }
  }, [viewMode, mediaDocs])

  const handleModeChange = (mode: 'grid' | 'list') => {
    setViewMode(mode)
    try {
      localStorage.setItem('payload-media-view-mode', mode)
    } catch {}
  }

  const handleCopyUrl = (e: React.MouseEvent, url?: string, id?: string | number) => {
    e.stopPropagation()
    e.preventDefault()
    if (!url) return
    const fullUrl = url.startsWith('http') ? url : window.location.origin + url
    navigator.clipboard.writeText(fullUrl)
    setCopiedId(id || url)
    setTimeout(() => {
      setCopiedId(null)
    }, 2000)
  }

  // Handle card click: If in drawer, select document in Payload; if on media page, view media detail
  const handleCardClick = (e: React.MouseEvent, doc: MediaDoc) => {
    e.preventDefault()
    e.stopPropagation()

    if (isDrawerContext()) {
      const drawer = containerRef.current?.closest('.list-drawer, .drawer, [class*="drawer"], [role="dialog"]')
        || document.querySelector('.list-drawer, .drawer')

      const root = drawer || document

      // Find the row corresponding to this media document in Payload's list table
      const row = root.querySelector(`tr[data-id="${doc.id}"]`)
        || document.querySelector(`tr[data-id="${doc.id}"]`)

      if (row) {
        // Payload renders a button in the first cell of the row when inside a drawer:
        // <button type="button" class="default-cell__first-cell">filename</button>
        const selectBtn = row.querySelector('.default-cell__first-cell, button, a') as HTMLElement | null
        if (selectBtn) {
          selectBtn.click()
          selectBtn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }))
          return
        }

        // Fallback to clicking any non-select cell or the row itself
        const clickable = (row.querySelector('td:not(.cell-_select)') || row) as HTMLElement
        clickable.click()
        clickable.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }))
        return
      }

      console.warn('Media row not found in drawer table for ID:', doc.id)
      return
    }

    // Normal standalone Media Library page: Navigate to media edit view
    router.push(`/admin/collections/media/${doc.id}`)
  }

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const cleanSearchTerm = searchTerm.trim().toLowerCase()
  const searchWords = cleanSearchTerm.split(/\s+/).filter(Boolean)

  const filteredDocs = mediaDocs.filter((doc) => {
    if (searchWords.length === 0) return true
    const filename = (doc.filename || '').toLowerCase().trim()
    const alt = (doc.alt || '').toLowerCase().trim()
    const prefix = (doc as any).prefix ? String((doc as any).prefix).toLowerCase().trim() : ''
    const normalizedFilename = filename.replace(/[-_.]+/g, ' ')
    return searchWords.every((w) =>
      filename.includes(w) ||
      alt.includes(w) ||
      prefix.includes(w) ||
      normalizedFilename.includes(w)
    )
  })

  return (
    <div className="mz-media-view-container" ref={containerRef}>
      {/* Top Bar with View Mode Selector */}
      <div className="mz-media-toolbar">
        <div className="mz-media-toolbar-left">
          <div className="mz-view-switch-group">
            <button
              type="button"
              onClick={() => handleModeChange('grid')}
              className={`mz-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              title="Grid View (Large visual cards)"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
              <span>Grid View</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('list')}
              className={`mz-view-btn ${viewMode === 'list' ? 'active' : ''}`}
              title="List View (Table rows)"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="8" y1="6" x2="21" y2="6"></line>
                <line x1="8" y1="12" x2="21" y2="12"></line>
                <line x1="8" y1="18" x2="21" y2="18"></line>
                <line x1="3" y1="6" x2="3.01" y2="6"></line>
                <line x1="3" y1="12" x2="3.01" y2="12"></line>
                <line x1="3" y1="18" x2="3.01" y2="18"></line>
              </svg>
              <span>List View</span>
            </button>
          </div>

          {cleanSearchTerm && (
            <span className="mz-media-count-badge">
              {filteredDocs.length} matching
            </span>
          )}
        </div>

        <div className="mz-media-toolbar-right">
          <button
            type="button"
            onClick={handleRefresh}
            className={`mz-refresh-btn ${isRefreshing || isLoading ? 'is-refreshing' : ''}`}
            title="Refresh Media"
            disabled={isRefreshing || isLoading}
          >
            <svg
              className={`mz-refresh-icon ${isRefreshing || isLoading ? 'spinning' : ''}`}
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
              <polyline points="21 3 21 8 16 8" />
            </svg>
          </button>
        </div>
      </div>

      {/* Grid Container */}
      {viewMode === 'grid' && (
        <div className="mz-grid-section">
          {isLoading && mediaDocs.length === 0 ? (
            <div className="mz-media-card-grid">
              {Array.from({ length: 10 }).map((_, idx) => (
                <SkeletonCard key={`skel-card-${idx}`} />
              ))}
            </div>
          ) : filteredDocs.length === 0 ? (
            <div className="mz-media-empty">
              <div className="mz-empty-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                  <polyline points="21 15 16 10 5 21"></polyline>
                </svg>
              </div>
              <p className="mz-empty-title">
                {cleanSearchTerm ? 'No matching media files' : 'No media files found'}
              </p>
              <p className="mz-empty-sub">
                {cleanSearchTerm
                  ? `No files found matching "${searchTerm}". Try a different search.`
                  : 'Upload an image or adjust your search filters.'}
              </p>
            </div>
          ) : (
            <div className="mz-media-card-grid">
              {filteredDocs.map((doc) => {
                const imageUrl = doc.thumbnailURL || doc.url || ''
                const isImage = doc.mimeType?.startsWith('image/') || /\.(jpg|jpeg|png|webp|svg|gif)$/i.test(doc.filename || '')

                return (
                  <div
                    key={doc.id}
                    onClick={(e) => handleCardClick(e, doc)}
                    className="mz-media-card"
                  >
                    {/* Image Preview Container */}
                    <div className="mz-card-preview">
                      {isImage && imageUrl ? (
                        <SkeletonImage
                          src={imageUrl}
                          alt={doc.alt || doc.filename || 'Media'}
                          className="mz-card-img"
                          loading="lazy"
                          variant="rectangular"
                          fallback={
                            <div className="mz-card-fallback">
                              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                <polyline points="14 2 14 8 20 8"></polyline>
                              </svg>
                              <span className="mz-file-ext">
                                {doc.filename?.split('.').pop() || 'FILE'}
                              </span>
                            </div>
                          }
                        />
                      ) : (
                        <div className="mz-card-fallback">
                          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                          </svg>
                          <span className="mz-file-ext">
                            {doc.filename?.split('.').pop() || 'FILE'}
                          </span>
                        </div>
                      )}

                      {/* Hover Overlay with Quick Actions */}
                      <div className="mz-card-overlay">
                        {isDrawerContext() ? (
                          <div className="mz-card-select-hint">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                              <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                            <span>Select Image</span>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={(e) => handleCopyUrl(e, doc.url, doc.id)}
                              className="mz-action-btn"
                              title="Copy Image URL"
                            >
                              {copiedId === doc.id || copiedId === doc.url ? (
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#156034" strokeWidth="3">
                                  <polyline points="20 6 9 17 4 12"></polyline>
                                </svg>
                              ) : (
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                </svg>
                              )}
                            </button>
                            {doc.url && (
                              <a
                                href={doc.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="mz-action-btn"
                                title="Open Full Image in New Tab"
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                                  <polyline points="15 3 21 3 21 9"></polyline>
                                  <line x1="10" y1="14" x2="21" y2="3"></line>
                                </svg>
                              </a>
                            )}
                          </>
                        )}
                      </div>

                      {/* Dimension / Size Badge */}
                      {(doc.width || doc.filesize) && (
                        <div className="mz-dimension-badge">
                          {doc.width && doc.height ? `${doc.width}Ã—${doc.height}` : formatFileSize(doc.filesize)}
                        </div>
                      )}
                    </div>

                    {/* Meta Card Info */}
                    <div className="mz-card-info">
                      <p className="mz-card-filename" title={doc.filename}>
                        {doc.filename || 'Untitled Media'}
                      </p>
                      <div className="mz-card-meta-row">
                        <span className="mz-card-alt" title={doc.alt}>
                          {doc.alt || 'No alt text'}
                        </span>
                        {doc.filesize && (
                          <span className="mz-card-size">
                            {formatFileSize(doc.filesize)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* List View Skeleton State while initial loading */}
      {viewMode === 'list' && isLoading && mediaDocs.length === 0 && (
        <div
          className="mz-list-skeleton-wrapper"
          style={{
            marginBottom: '16px',
            borderRadius: '10px',
            overflow: 'hidden',
            border: '1px solid #e2e8f0',
            background: '#ffffff',
          }}
        >
          {Array.from({ length: 8 }).map((_, idx) => (
            <SkeletonRow key={`list-skel-${idx}`} />
          ))}
        </div>
      )}

      {/* Scoped CSS for Payload Admin */}
      <style>{`
        .mz-media-view-container {
          width: 100%;
          margin: 16px 0 24px 0;
          font-family: 'Public Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          box-sizing: border-box;
        }
        .mz-media-toolbar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 10px 14px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
          margin-bottom: 16px;
        }
        .mz-media-toolbar-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .mz-view-switch-group {
          display: inline-flex;
          background: #f1f5f9;
          padding: 3px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }
        .mz-view-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 6px;
          border: none;
          background: transparent;
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .mz-view-btn svg {
          width: 15px !important;
          height: 15px !important;
          max-width: 15px !important;
          max-height: 15px !important;
          flex-shrink: 0;
        }
        .mz-view-btn:hover {
          color: #1e293b;
          background: rgba(255, 255, 255, 0.5);
        }
        .mz-view-btn.active {
          background: #ffffff;
          color: #156034;
          font-weight: 700;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
        }
        .mz-media-count-badge {
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          background: #f8fafc;
          padding: 4px 8px;
          border-radius: 6px;
          border: 1px solid #e2e8f0;
        }
        .mz-media-toolbar-right {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .mz-refresh-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: #ffffff;
          color: #64748b;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .mz-refresh-btn:hover:not(:disabled) {
          background: #f1f5f9;
          color: #0f172a;
          border-color: #cbd5e1;
        }
        .mz-refresh-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        .mz-refresh-icon {
          width: 15px !important;
          height: 15px !important;
          max-width: 15px !important;
          max-height: 15px !important;
          display: inline-block !important;
          transform-origin: center center !important;
          transition: transform 0.15s ease;
        }
        .mz-refresh-icon.spinning {
          animation: mz-spin 0.75s cubic-bezier(0.4, 0, 0.2, 1) infinite !important;
          transform-origin: center center !important;
        }
        @keyframes mz-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .mz-grid-section {
          width: 100%;
        }
        .mz-media-loading, .mz-media-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 24px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          text-align: center;
          min-height: 200px;
        }
        .mz-spinner {
          width: 28px;
          height: 28px;
          border: 3px solid #156034;
          border-top-color: transparent;
          border-radius: 50%;
          animation: mz-spin 0.8s linear infinite;
          margin-bottom: 12px;
        }
        .mz-media-loading p {
          font-size: 13px;
          color: #64748b;
          margin: 0;
        }
        .mz-empty-icon {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: #f1f5f9;
          color: #94a3b8;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 12px;
        }
        .mz-empty-icon svg {
          width: 24px !important;
          height: 24px !important;
          max-width: 24px !important;
          max-height: 24px !important;
        }
        .mz-empty-title {
          font-size: 14px;
          font-weight: 600;
          color: #334155;
          margin: 0 0 4px 0;
        }
        .mz-empty-sub {
          font-size: 12px;
          color: #94a3b8;
          margin: 0;
        }
        .mz-media-card-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 16px;
        }
        @media (max-width: 1200px) {
          .mz-media-card-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }
        @media (max-width: 900px) {
          .mz-media-card-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        @media (max-width: 600px) {
          .mz-media-card-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        .mz-media-card {
          position: relative;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
        }
        .mz-media-card:hover {
          border-color: #156034;
          transform: translateY(-2px);
          box-shadow: 0 8px 18px -4px rgba(21, 96, 52, 0.15), 0 4px 8px -2px rgba(0, 0, 0, 0.05);
        }
        .mz-card-preview {
          position: relative;
          width: 100%;
          aspect-ratio: 1 / 1;
          background: #f8fafc;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .mz-card-img {
          width: 100% !important;
          height: 100% !important;
          object-fit: cover !important;
          display: block;
          transition: transform 0.3s ease;
        }
        .mz-media-card:hover .mz-card-img {
          transform: scale(1.05);
        }
        .mz-card-fallback {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #94a3b8;
          padding: 12px;
        }
        .mz-card-fallback svg {
          width: 28px !important;
          height: 28px !important;
          max-width: 28px !important;
          max-height: 28px !important;
        }
        .mz-file-ext {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.5px;
          color: #64748b;
          margin-top: 4px;
        }
        .mz-card-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.45);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          opacity: 0;
          transition: opacity 0.2s ease;
        }
        .mz-media-card:hover .mz-card-overlay {
          opacity: 1;
        }
        .mz-card-select-hint {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #124B41;
          color: #ffffff;
          padding: 7px 16px;
          border-radius: 20px;
          font-size: 12.5px;
          font-weight: 700;
          box-shadow: 0 4px 14px rgba(18, 75, 65, 0.45);
          pointer-events: none;
          transform: scale(0.95);
          transition: transform 0.15s ease;
        }
        .mz-media-card:hover .mz-card-select-hint {
          transform: scale(1.05);
        }
        .mz-action-btn {
          width: 34px !important;
          height: 34px !important;
          max-width: 34px !important;
          max-height: 34px !important;
          border-radius: 50%;
          background: #ffffff;
          border: none;
          color: #1e293b;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
          transition: transform 0.15s ease, background 0.15s ease;
          padding: 0;
        }
        .mz-action-btn:hover {
          transform: scale(1.12);
          background: #f8fafc;
        }
        .mz-action-btn svg {
          width: 15px !important;
          height: 15px !important;
          max-width: 15px !important;
          max-height: 15px !important;
          display: block;
        }
        .mz-dimension-badge {
          position: absolute;
          bottom: 6px;
          right: 6px;
          padding: 2px 6px;
          background: rgba(0, 0, 0, 0.65);
          color: #ffffff;
          font-size: 10px;
          font-family: monospace;
          border-radius: 4px;
          backdrop-filter: blur(2px);
          pointer-events: none;
        }
        .mz-card-info {
          padding: 10px 12px;
          background: #ffffff;
          border-top: 1px solid #f1f5f9;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .mz-card-filename {
          font-size: 12px;
          font-weight: 600;
          color: #1e293b;
          margin: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .mz-media-card:hover .mz-card-filename {
          color: #156034;
        }
        .mz-card-meta-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11px;
          color: #64748b;
        }
        .mz-card-alt {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 90px;
          color: #94a3b8;
          font-style: italic;
        }
        .mz-card-size {
          font-family: monospace;
          font-size: 10px;
          color: #94a3b8;
        }

        /* List View & Table Thumbnail Skeletons */
        .file__thumbnail,
        .thumbnail,
        .mz-cell-cover-thumbnail,
        .mz-cell-news-thumbnail {
          position: relative !important;
          overflow: hidden !important;
          border-radius: 6px !important;
          background-color: #e2e8f0 !important;
        }

        .file__thumbnail.mz-thumb-loading,
        .thumbnail.mz-thumb-loading {
          position: relative !important;
          overflow: hidden !important;
          background-color: #e2e8f0 !important;
        }

        .file__thumbnail.mz-thumb-loading::after,
        .thumbnail.mz-thumb-loading::after {
          position: absolute !important;
          top: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
          left: 0 !important;
          transform: translateX(-100%);
          background-image: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.65) 50%,
            rgba(255, 255, 255, 0) 100%
          ) !important;
          animation: mz-shimmer-kf 1.6s infinite ease-in-out !important;
          content: '' !important;
          pointer-events: none !important;
        }

        .file__thumbnail img,
        .thumbnail img {
          transition: opacity 0.35s ease !important;
        }

        .file__thumbnail.mz-thumb-loading img,
        .thumbnail.mz-thumb-loading img {
          opacity: 0 !important;
        }

        .file__thumbnail.mz-thumb-loaded img,
        .thumbnail.mz-thumb-loaded img {
          opacity: 1 !important;
        }

        @keyframes mz-shimmer-kf {
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  )
}

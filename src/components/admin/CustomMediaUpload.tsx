'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useField, useDocumentInfo, useForm, useFormProcessing } from '@payloadcms/ui'
import { Skeleton, SkeletonImage } from '@/components/ui/Skeleton'

interface CustomMediaUploadProps {
  [key: string]: any
}

export function CustomMediaUpload(props: CustomMediaUploadProps) {
  const { data } = useDocumentInfo()
  const { setModified } = useForm()

  // File field state from Payload form
  const {
    value: fileValue,
    setValue: setFileValue,
    showError,
    errorMessage,
  } = useField<File | null>({
    path: 'file',
  })

  // Alt field state from Payload form (for auto-filling)
  const altField = useField<string>({
    path: 'alt',
  })

  const isProcessing = useFormProcessing()
  const [imageLoaded, setImageLoaded] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [removedFile, setRemovedFile] = useState(false)
  const [showUrlModal, setShowUrlModal] = useState(false)
  const [urlInput, setUrlInput] = useState('')
  const [isFetchingUrl, setIsFetchingUrl] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [previewSrc, setPreviewSrc] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Reset imageLoaded whenever previewSrc changes
  useEffect(() => {
    setImageLoaded(false)
  }, [previewSrc])

  // Generate object preview URL for newly selected file or existing data
  useEffect(() => {
    if (removedFile) {
      setPreviewSrc(null)
      return
    }

    if (fileValue instanceof File) {
      if (fileValue.type.startsWith('image/')) {
        const objectUrl = URL.createObjectURL(fileValue)
        setPreviewSrc(objectUrl)
        return () => URL.revokeObjectURL(objectUrl)
      } else {
        setPreviewSrc(null)
      }
    } else if (!removedFile && data?.url && typeof data.url === 'string') {
      setPreviewSrc(data.url)
    } else {
      setPreviewSrc(null)
    }
  }, [fileValue, data?.url, removedFile])

  // Helper to format bytes
  const formatFileSize = (bytes?: number) => {
    if (!bytes || bytes <= 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
  }

  // Auto-populate Alt text from filename if empty
  const populateAltIfEmpty = (filename: string) => {
    if (!altField?.value || altField.value === 'Media Asset') {
      const cleanName = filename
        .replace(/\.[^/.]+$/, '')
        .replace(/[-_]+/g, ' ')
        .trim()
      if (cleanName) {
        const formatted = cleanName.charAt(0).toUpperCase() + cleanName.slice(1)
        altField.setValue(formatted)
      }
    }
  }

  // Handle local file selection
  const handleFileSelect = useCallback(
    (file: File) => {
      // Validate 100MB limit
      const MAX_SIZE = 100 * 1024 * 1024
      if (file.size > MAX_SIZE) {
        setFetchError('File size exceeds 100MB limit.')
        return
      }

      setFetchError(null)
      setRemovedFile(false)
      setFileValue(file)
      setModified(true)
      populateAltIfEmpty(file.name)
    },
    [setFileValue, setModified]
  )

  // Handle Drag & Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0]
      handleFileSelect(droppedFile)
    }
  }

  // Handle remote URL fetch via our server API proxy
  const handleFetchUrl = async () => {
    if (!urlInput.trim()) return

    setIsFetchingUrl(true)
    setFetchError(null)

    try {
      const res = await fetch('/api/admin/fetch-media-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput.trim() }),
      })

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}))
        throw new Error(errJson.error || `Download failed with HTTP ${res.status}`)
      }

      const contentType = res.headers.get('Content-Type') || 'application/octet-stream'
      const rawFilename = res.headers.get('X-Filename')
      const filename = rawFilename ? decodeURIComponent(rawFilename) : 'downloaded_asset.jpg'

      const blob = await res.blob()
      const remoteFile = new File([blob], filename, {
        type: contentType,
        lastModified: Date.now(),
      })

      handleFileSelect(remoteFile)
      setShowUrlModal(false)
      setUrlInput('')
    } catch (err: any) {
      setFetchError(err.message || 'Failed to download file from URL.')
    } finally {
      setIsFetchingUrl(false)
    }
  }

  // Clear current selected file
  const handleRemoveFile = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    setRemovedFile(true)
    setFileValue(null)
    setPreviewSrc(null)
    setFetchError(null)
    setModified(true)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const currentFilename = !removedFile
    ? fileValue instanceof File
      ? fileValue.name
      : (data?.filename as string) || null
    : null

  const currentFilesize = !removedFile
    ? fileValue instanceof File
      ? fileValue.size
      : (data?.filesize as number) || null
    : null

  const currentMimeType = !removedFile
    ? fileValue instanceof File
      ? fileValue.type
      : (data?.mimeType as string) || null
    : null

  const hasFile = Boolean(currentFilename)

  return (
    <div className="custom-media-upload-wrapper">
      {/* Hidden native file input */}
      <input
        ref={fileInputRef}
        type="file"
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFileSelect(e.target.files[0])
          }
        }}
      />

      {/* Main Upload Dropzone Area */}
      {!hasFile ? (
        <div
          className={`custom-media-dropzone ${isDragging ? 'is-dragging' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={(e) => {
            // Only trigger file picker if clicked on dropzone background
            if (e.target === e.currentTarget) {
              fileInputRef.current?.click()
            }
          }}
        >
          {/* Cloud Upload Icon */}
          <div className="custom-dropzone-cloud-icon">
            <svg
              width="54"
              height="54"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
              <path d="M12 12v9" />
              <path d="m8 16 4-4 4 4" />
            </svg>
          </div>

          {/* Heading & Subtitle */}
          <h3 className="custom-dropzone-title">Drag & Drop your file here</h3>
          <p className="custom-dropzone-subtitle">or choose from your device</p>

          {/* Action Buttons Row */}
          {!showUrlModal ? (
            <div className="custom-dropzone-buttons">
              <button
                type="button"
                className="custom-btn-choose-file"
                onClick={() => fileInputRef.current?.click()}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                Choose File
              </button>

              <button
                type="button"
                className="custom-btn-paste-url"
                onClick={() => {
                  setShowUrlModal(true)
                  setFetchError(null)
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
                Paste URL
              </button>
            </div>
          ) : (
            /* Paste URL Input Bar */
            <div className="custom-paste-url-bar" onClick={(e) => e.stopPropagation()}>
              <div className="custom-paste-url-input-wrap">
                <input
                  type="url"
                  placeholder="Paste direct image or video URL (https://...)"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleFetchUrl()
                    }
                  }}
                  autoFocus
                  disabled={isFetchingUrl}
                />
              </div>

              <div className="custom-paste-url-actions">
                <button
                  type="button"
                  className="custom-btn-fetch"
                  onClick={handleFetchUrl}
                  disabled={isFetchingUrl || !urlInput.trim()}
                >
                  {isFetchingUrl ? (
                    <>
                      <span className="custom-btn-spinner" />
                      Downloading...
                    </>
                  ) : (
                    'Attach'
                  )}
                </button>
                <button
                  type="button"
                  className="custom-btn-cancel"
                  onClick={() => {
                    setShowUrlModal(false)
                    setUrlInput('')
                    setFetchError(null)
                  }}
                  disabled={isFetchingUrl}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Error Message if URL download failed */}
          {fetchError && <div className="custom-dropzone-error">{fetchError}</div>}

          {/* Helper Text */}
          <p className="custom-dropzone-hint">
            Supports images, videos and other media files (Max 100MB)
          </p>
        </div>
      ) : (
        /* Selected / Existing File Preview Card */
        <div className="custom-selected-file-card">
          <div
            className={`custom-file-preview-area ${
              (!imageLoaded || isProcessing) && currentMimeType?.startsWith('image/')
                ? 'is-loading mz-thumb-loading'
                : 'mz-thumb-loaded'
            }`}
          >
            {previewSrc && currentMimeType?.startsWith('image/') ? (
              <SkeletonImage
                src={previewSrc}
                alt={currentFilename || 'Media preview'}
                className="custom-file-thumb"
                variant="rounded"
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageLoaded(true)}
              />
            ) : !previewSrc && currentMimeType?.startsWith('image/') ? (
              <Skeleton
                variant="rounded"
                style={{ width: '100%', height: '100%' }}
              />
            ) : currentMimeType?.startsWith('video/') ? (
              <div className="custom-file-generic-icon video">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="23 7 16 12 23 17 23 7" />
                  <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                </svg>
              </div>
            ) : (
              <div className="custom-file-generic-icon doc">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              </div>
            )}
          </div>

          <div className="custom-file-details">
            <h4 className="custom-file-name" title={currentFilename || ''}>
              {currentFilename}
            </h4>
            <div className="custom-file-meta-row">
              {currentFilesize && (
                <span className="custom-file-badge size">{formatFileSize(currentFilesize)}</span>
              )}
              {currentMimeType && (
                <span className="custom-file-badge mime">{currentMimeType}</span>
              )}
              {isProcessing ? (
                <span className="custom-file-badge uploading">
                  <span className="custom-btn-spinner" style={{ width: '10px', height: '10px', borderWidth: '1.5px', borderTopColor: '#3b82f6' }} />
                  Uploading...
                </span>
              ) : fileValue instanceof File ? (
                <span className="custom-file-badge ready">Ready to upload</span>
              ) : null}
            </div>
          </div>

          <div className="custom-file-card-actions">
            <button
              type="button"
              className="custom-btn-replace"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                fileInputRef.current?.click()
              }}
              title="Select a different file"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Replace
            </button>
            <button
              type="button"
              className="custom-btn-remove"
              onClick={handleRemoveFile}
              title="Remove file"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
              Remove
            </button>
          </div>
        </div>
      )}

      {/* Payload Validation Error */}
      {showError && errorMessage && (
        <div className="custom-upload-field-error">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
          </svg>
          {errorMessage}
        </div>
      )}
    </div>
  )
}

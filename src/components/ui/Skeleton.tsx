'use client'

import React, { useState, useEffect, useRef } from 'react'

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
  variant?: 'rectangular' | 'rounded' | 'circular' | 'text'
  width?: string | number
  height?: string | number
  aspectRatio?: string
  animate?: boolean
  children?: React.ReactNode
  style?: React.CSSProperties
}

/**
 * Universal Skeleton Loader Primitive
 * High performance shimmer effect compatible with both frontend and Payload admin
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  variant = 'rounded',
  width,
  height,
  aspectRatio,
  animate = true,
  children,
  style,
  ...rest
}) => {
  const getBorderRadius = () => {
    switch (variant) {
      case 'circular':
        return '9999px'
      case 'rectangular':
        return '0px'
      case 'text':
        return '4px'
      case 'rounded':
      default:
        return '8px'
    }
  }

  const computedStyle: React.CSSProperties = {
    width: width ?? '100%',
    height: height ?? (variant === 'text' ? '1em' : '100%'),
    aspectRatio: aspectRatio,
    borderRadius: getBorderRadius(),
    ...style,
  }

  return (
    <div
      className={`mz-skeleton-primitive ${animate ? 'mz-skeleton-shimmer' : ''} ${className}`}
      style={computedStyle}
      aria-hidden="true"
      {...rest}
    >
      {children}
      <style jsx global>{`
        .mz-skeleton-primitive {
          position: relative;
          overflow: hidden;
          background-color: #e2e8f0;
          display: block;
          box-sizing: border-box;
        }

        .mz-skeleton-shimmer::after {
          position: absolute;
          top: 0;
          right: 0;
          bottom: 0;
          left: 0;
          transform: translateX(-100%);
          background-image: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.55) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          animation: mz-shimmer-kf 1.6s infinite ease-in-out;
          content: '';
          pointer-events: none;
        }

        @keyframes mz-shimmer-kf {
          100% {
            transform: translateX(100%);
          }
        }

        /* Dark mode support */
        @media (prefers-color-scheme: dark) {
          [data-theme='dark'] .mz-skeleton-primitive,
          .dark .mz-skeleton-primitive {
            background-color: #1e293b;
          }
          [data-theme='dark'] .mz-skeleton-shimmer::after,
          .dark .mz-skeleton-shimmer::after {
            background-image: linear-gradient(
              90deg,
              rgba(255, 255, 255, 0) 0%,
              rgba(255, 255, 255, 0.08) 50%,
              rgba(255, 255, 255, 0) 100%
            );
          }
        }
      `}</style>
    </div>
  )
}

export interface SkeletonImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string
  alt?: string
  className?: string
  wrapperClassName?: string
  skeletonClassName?: string
  aspectRatio?: string
  variant?: 'rectangular' | 'rounded' | 'circular'
  fallback?: React.ReactNode
  showSkeletonWhileLoading?: boolean
  onLoad?: (e: React.SyntheticEvent<HTMLImageElement>) => void
  onError?: (e: React.SyntheticEvent<HTMLImageElement>) => void
}

/**
 * SkeletonImage Component
 * Displays a smooth skeleton shimmer until the image has completely loaded over the network.
 * Provides smooth opacity fade-in transition and graceful fallback on error.
 */
export const SkeletonImage: React.FC<SkeletonImageProps> = ({
  src,
  alt = 'Media asset',
  className = '',
  wrapperClassName = '',
  skeletonClassName = '',
  aspectRatio,
  variant = 'rounded',
  fallback,
  showSkeletonWhileLoading = true,
  onLoad,
  onError,
  style,
  ...imgProps
}) => {
  const [isLoaded, setIsLoaded] = useState<boolean>(false)
  const [hasError, setHasError] = useState<boolean>(false)
  const imgRef = useRef<HTMLImageElement>(null)

  // Check if image is already cached/completed on mount or src change
  useEffect(() => {
    if (!src) {
      setHasError(true)
      return
    }
    setHasError(false)

    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setIsLoaded(true)
    } else {
      setIsLoaded(false)
    }
  }, [src])

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    setIsLoaded(true)
    setHasError(false)
    if (onLoad) onLoad(e)
  }

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    setHasError(true)
    setIsLoaded(true)
    if (onError) onError(e)
  }

  return (
    <div
      className={`mz-skeleton-image-wrapper ${wrapperClassName}`}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        aspectRatio: aspectRatio,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Skeleton Shimmer displayed while image is still downloading */}
      {showSkeletonWhileLoading && !isLoaded && !hasError && (
        <Skeleton
          variant={variant}
          aspectRatio={aspectRatio}
          className={`mz-skeleton-image-placeholder ${skeletonClassName}`}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 1,
          }}
        />
      )}

      {/* Actual Image */}
      {src && !hasError ? (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          onLoad={handleImageLoad}
          onError={handleImageError}
          className={`mz-skeleton-img ${className}`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            opacity: isLoaded ? 1 : 0,
            transition: 'opacity 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
            ...style,
          }}
          {...imgProps}
        />
      ) : null}

      {/* Graceful Fallback if image failed to load or has no src */}
      {hasError && (
        <div
          className="mz-skeleton-image-fallback"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            color: '#94a3b8',
            backgroundColor: '#f8fafc',
            padding: '8px',
          }}
        >
          {fallback || (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <circle cx="8.5" cy="8.5" r="1.5"></circle>
              <polyline points="21 15 16 10 5 21"></polyline>
            </svg>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * SkeletonCard Component
 * Useful for grid view loading states (displays a media card with thumbnail shimmer and metadata lines)
 */
export const SkeletonCard: React.FC<{
  aspectRatio?: string
  className?: string
}> = ({ aspectRatio = '1 / 1', className = '' }) => {
  return (
    <div
      className={`mz-skeleton-card ${className}`}
      style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '10px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)',
      }}
    >
      <div style={{ width: '100%', aspectRatio, position: 'relative' }}>
        <Skeleton variant="rectangular" style={{ width: '100%', height: '100%' }} />
      </div>
      <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <Skeleton variant="text" width="75%" height="12px" />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Skeleton variant="text" width="40%" height="10px" />
          <Skeleton variant="text" width="25%" height="10px" />
        </div>
      </div>
    </div>
  )
}

/**
 * SkeletonRow Component
 * Useful for list/table view loading states (displays a table row with thumbnail shimmer and filename)
 */
export const SkeletonRow: React.FC<{
  className?: string
}> = ({ className = '' }) => {
  return (
    <div
      className={`mz-skeleton-row ${className}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '10px 16px',
        gap: '14px',
        background: '#ffffff',
        borderBottom: '1px solid #f1f5f9',
      }}
    >
      <Skeleton variant="rounded" width="40px" height="40px" style={{ flexShrink: 0 }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
        <Skeleton variant="text" width="45%" height="13px" />
        <Skeleton variant="text" width="25%" height="10px" />
      </div>
      <Skeleton variant="text" width="80px" height="12px" style={{ marginLeft: 'auto' }} />
    </div>
  )
}

export default Skeleton


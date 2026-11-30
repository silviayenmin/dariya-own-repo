'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useListQuery, useTableColumns } from '@payloadcms/ui'
import { Sparkles } from 'lucide-react'

type FilterKey = 'all' | 'published' | 'draft' | 'nested'

interface FilterCounts {
  all: number
  published: number
  draft: number
  nested: number
}

const THEME_PRIMARY = '#124B41'
const THEME_TINT_BG = '#E8F3F1'
const THEME_TINT_BORDER = '#C2DFDA'

export const CollectionListFilterPills: React.FC = () => {
  const { collectionSlug, query, handleWhereChange, data } = useListQuery()
  const { columns, moveColumn } = useTableColumns()
  const isReorderingActionsRef = useRef(false)
  const activeCollection = collectionSlug || 'pages'
  const showNestedFilter = activeCollection === 'pages'

  // Always keep the "actions" column pinned as the very last column
  useEffect(() => {
    if (!Array.isArray(columns) || columns.length === 0 || !moveColumn) return
    const actionsIndex = columns.findIndex((col) => col?.accessor === 'actions')
    if (actionsIndex === -1 || !columns[actionsIndex]?.active) return

    let lastActiveIndex = -1
    for (let i = 0; i < columns.length; i++) {
      if (columns[i]?.active) lastActiveIndex = i
    }

    if (lastActiveIndex > actionsIndex && !isReorderingActionsRef.current) {
      isReorderingActionsRef.current = true
      const timer = setTimeout(() => {
        Promise.resolve(
          moveColumn({ fromIndex: actionsIndex, toIndex: columns.length - 1 }),
        ).finally(() => {
          isReorderingActionsRef.current = false
        })
      }, 120)
      return () => {
        clearTimeout(timer)
        isReorderingActionsRef.current = false
      }
    }
  }, [columns, moveColumn])

  const [counts, setCounts] = useState<FilterCounts>({
    all: data?.totalDocs ?? 0,
    published: 0,
    draft: 0,
    nested: 0,
  })

  const activeFilter: FilterKey = useMemo(() => {
    const where = (query?.where || {}) as Record<string, any>
    if (where?._status?.equals === 'published') return 'published'
    if (where?._status?.equals === 'draft') return 'draft'
    if (showNestedFilter && (where?.parent?.exists === true || where?.parent?.exists === 'true')) {
      return 'nested'
    }
    return 'all'
  }, [query?.where, showNestedFilter])

  useEffect(() => {
    let active = true

    async function loadCounts() {
      try {
        const requests = [
          fetch(`/api/${activeCollection}?limit=0&depth=0`, { cache: 'no-store' }),
          fetch(`/api/${activeCollection}?limit=0&depth=0&where[_status][equals]=published`, {
            cache: 'no-store',
          }),
          fetch(`/api/${activeCollection}?limit=0&depth=0&where[_status][equals]=draft`, {
            cache: 'no-store',
          }),
        ]
        if (showNestedFilter) {
          requests.push(
            fetch(`/api/${activeCollection}?limit=0&depth=0&where[parent][exists]=true`, {
              cache: 'no-store',
            }),
          )
        }

        const responses = await Promise.all(requests)
        const jsons = await Promise.all(responses.map((r) => (r.ok ? r.json() : null)))

        if (!active) return
        setCounts({
          all: jsons[0]?.totalDocs ?? 0,
          published: jsons[1]?.totalDocs ?? 0,
          draft: jsons[2]?.totalDocs ?? 0,
          nested: showNestedFilter ? (jsons[3]?.totalDocs ?? 0) : 0,
        })
      } catch {
        // Ignore silent background refresh error
      }
    }

    loadCounts()
    return () => {
      active = false
    }
  }, [activeCollection, showNestedFilter, data?.totalDocs])

  const applyFilter = async (key: FilterKey) => {
    if (!handleWhereChange) return
    if (key === 'all') {
      await handleWhereChange({})
    } else if (key === 'published') {
      await handleWhereChange({ _status: { equals: 'published' } })
    } else if (key === 'draft') {
      await handleWhereChange({ _status: { equals: 'draft' } })
    } else if (key === 'nested') {
      await handleWhereChange({ parent: { exists: true } })
    }
  }

  const pills = [
    { key: 'all' as const, label: 'All', count: counts.all },
    { key: 'published' as const, label: 'Published', count: counts.published, dotColor: '#10B981' },
    { key: 'draft' as const, label: 'Drafts', count: counts.draft, dotColor: '#F59E0B' },
    ...(showNestedFilter
      ? [{ key: 'nested' as const, label: 'Nested Subpages', count: counts.nested, isNested: true }]
      : []),
  ]

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '10px',
        marginTop: '2px',
        marginBottom: '22px',
      }}
    >
      {pills.map((pill) => {
        const isActive = activeFilter === pill.key
        return (
          <button
            key={pill.key}
            type="button"
            onClick={() => applyFilter(pill.key)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '9999px',
              fontSize: '13px',
              fontWeight: isActive ? 600 : 500,
              cursor: 'pointer',
              transition: 'all 0.16s ease',
              backgroundColor: isActive ? THEME_PRIMARY : '#FFFFFF',
              color: isActive ? '#FFFFFF' : '#334155',
              border: `1px solid ${isActive ? THEME_PRIMARY : '#E2E8F0'}`,
              boxShadow: isActive
                ? '0 3px 10px rgba(18, 75, 65, 0.28)'
                : '0 1px 2px rgba(15, 23, 42, 0.03)',
            }}
            onMouseEnter={(e) => {
              if (!isActive) {
                e.currentTarget.style.borderColor = THEME_TINT_BORDER
                e.currentTarget.style.backgroundColor = THEME_TINT_BG
                e.currentTarget.style.color = THEME_PRIMARY
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) {
                e.currentTarget.style.borderColor = '#E2E8F0'
                e.currentTarget.style.backgroundColor = '#FFFFFF'
                e.currentTarget.style.color = '#334155'
              }
            }}
          >
            {pill.dotColor && (
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: isActive ? '#FFFFFF' : pill.dotColor,
                  boxShadow: isActive ? 'none' : `0 0 0 2px ${pill.dotColor}28`,
                  flexShrink: 0,
                }}
              />
            )}

            {pill.isNested && (
              <Sparkles
                size={13.5}
                strokeWidth={2.2}
                style={{ color: isActive ? '#FFFFFF' : '#2DD4BF', flexShrink: 0 }}
              />
            )}

            <span>{pill.label}</span>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '20px',
                height: '20px',
                padding: '0 6px',
                borderRadius: '9999px',
                fontSize: '11.5px',
                fontWeight: 700,
                backgroundColor: isActive ? 'rgba(255, 255, 255, 0.24)' : '#F1F5F9',
                color: isActive ? '#FFFFFF' : '#475569',
              }}
            >
              {pill.count}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default CollectionListFilterPills

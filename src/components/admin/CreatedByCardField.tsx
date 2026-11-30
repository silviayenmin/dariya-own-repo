'use client'

import React, { useEffect, useState } from 'react'
import { useAuth, useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { Lock, ShieldCheck, User as UserIcon } from 'lucide-react'
import type { UIFieldClientProps } from 'payload'

interface AuthorInfo {
  id?: string | number
  firstName?: string
  lastName?: string
  name?: string
  email?: string
  role?: string
  designation?: string
  profileImage?: any
}

function resolveRoleLabel(role?: string, designation?: string): string {
  const r = (role || '').toLowerCase()
  if (r === 'admin') return designation?.trim() || 'Super Admin'
  if (r === 'publisher' || r === 'editor') return 'Publisher'
  if (r === 'author') return 'Content Author'
  if (r === 'admissions') return 'Admission Officer'
  return designation?.trim() || (role ? role : 'Super Admin')
}

function resolveAvatarUrl(img: any): string | null {
  if (!img) return null
  if (typeof img === 'object' && img?.url) return img.url
  if (typeof img === 'string' && (img.startsWith('/') || img.startsWith('http'))) return img
  return null
}

export const CreatedByCardField: React.FC<UIFieldClientProps> = () => {
  const { user: currentUser } = useAuth()
  const { id: docId } = useDocumentInfo()
  const createdByRaw = useFormFields(([fields]) => fields?.createdBy?.value)

  const [author, setAuthor] = useState<AuthorInfo | null>(null)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    let active = true

    async function loadAuthor() {
      // 1. Populated user object in form state
      if (createdByRaw && typeof createdByRaw === 'object' && !Array.isArray(createdByRaw)) {
        const obj = createdByRaw as AuthorInfo
        if (!active) return
        setAuthor(obj)
        const directUrl = resolveAvatarUrl(obj.profileImage)
        if (directUrl) {
          setAvatarUrl(directUrl)
          setImgError(false)
        } else if (obj.profileImage && (typeof obj.profileImage === 'number' || typeof obj.profileImage === 'string')) {
          try {
            const mRes = await fetch(`/api/media/${obj.profileImage}`)
            const mDoc = mRes.ok ? await mRes.json() : null
            if (active && mDoc?.url) {
              setAvatarUrl(mDoc.url)
              setImgError(false)
            }
          } catch {
            // ignore
          }
        }
        return
      }

      // 2. Numeric or string user ID in form state
      if (createdByRaw && (typeof createdByRaw === 'string' || typeof createdByRaw === 'number')) {
        try {
          const res = await fetch(`/api/users/${createdByRaw}?depth=1`)
          const doc = res.ok ? await res.json() : null
          if (active && doc) {
            setAuthor(doc)
            setAvatarUrl(resolveAvatarUrl(doc.profileImage))
            setImgError(false)
            return
          }
        } catch {
          // ignore
        }
      }

      // 3. New unsaved document -> default to currently logged-in user
      if (!docId && currentUser) {
        if (!active) return
        const u = currentUser as unknown as AuthorInfo
        setAuthor(u)
        setAvatarUrl(resolveAvatarUrl(u.profileImage))
        setImgError(false)
        return
      }

      // 4. Existing document where createdBy wasn't set
      if (active) {
        setAuthor(null)
        setAvatarUrl(null)
      }
    }

    loadAuthor()
    return () => {
      active = false
    }
  }, [createdByRaw, docId, currentUser])

  const firstName = (author?.firstName || '').trim()
  const lastName = (author?.lastName || '').trim()
  const fullName =
    firstName || lastName
      ? `${firstName}${lastName ? ` ${lastName}` : ''}`
      : author?.name?.trim() ||
        (author?.email ? author.email.split('@')[0] : '') ||
        (docId ? 'Yenmin' : 'Mount Zion CMS')

  const email = (author?.email || '').trim() || (docId ? 'Created before author tracking' : 'Signed-in account')
  const roleLabel = author ? resolveRoleLabel(author.role, author.designation) : 'Super Admin'

  const initials =
    firstName && lastName
      ? `${firstName[0]}${lastName[0]}`.toUpperCase()
      : fullName.slice(0, 2).toUpperCase()

  return (
    <div data-field-name="createdByCard">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          marginBottom: '12px',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            fontFamily: "'Public Sans', sans-serif",
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '0.03em',
            textTransform: 'uppercase',
            color: '#0F172A',
          }}
        >
          <UserIcon size={14} strokeWidth={2.2} style={{ color: '#124B41', flexShrink: 0 }} />
          <span>CREATED BY</span>
        </div>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '3px 9px',
            borderRadius: '6px',
            backgroundColor: '#F8FAFC',
            border: '1px solid #E2E8F0',
            color: '#475569',
            fontSize: '11.5px',
            fontWeight: 600,
            lineHeight: 1.2,
          }}
        >
          <Lock size={11} strokeWidth={2.2} style={{ color: '#64748B', flexShrink: 0 }} />
          <span>Fixed</span>
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px 14px',
          borderRadius: '10px',
          border: '1px solid #E2E8F0',
          backgroundColor: '#FFFFFF',
          minWidth: 0,
        }}
      >
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: '1px solid #E2E8F0',
            backgroundColor: '#E8F3F1',
            color: '#124B41',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '13px',
            fontWeight: 700,
            flexShrink: 0,
            overflow: 'hidden',
          }}
        >
          {avatarUrl && !imgError ? (
            <img
              src={avatarUrl}
              alt={fullName}
              onError={() => setImgError(true)}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          ) : (
            <span>{initials}</span>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '3px',
            minWidth: 0,
            flex: '1 1 auto',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
              minWidth: 0,
            }}
          >
            <span
              style={{
                fontSize: '14px',
                fontWeight: 700,
                color: '#0F172A',
                lineHeight: 1.25,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {fullName}
            </span>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '2px 8px',
                borderRadius: '9999px',
                backgroundColor: '#E8F3F1',
                border: '1px solid #C2DFDA',
                color: '#124B41',
                fontSize: '11px',
                fontWeight: 600,
                lineHeight: 1.25,
                whiteSpace: 'nowrap',
              }}
            >
              <ShieldCheck size={11.5} strokeWidth={2.2} style={{ flexShrink: 0 }} />
              <span>{roleLabel}</span>
            </span>
          </div>

          <div
            style={{
              fontSize: '12.5px',
              color: '#64748B',
              lineHeight: 1.3,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
            title={email}
          >
            {email}
          </div>
        </div>
      </div>

      <div
        className="field-description"
        style={{
          fontSize: '12px',
          color: '#64748b',
          lineHeight: 1.45,
          marginTop: '10px',
        }}
      >
        Document author is fixed and linked to login credentials.
      </div>
    </div>
  )
}

export default CreatedByCardField


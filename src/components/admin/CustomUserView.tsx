import React from 'react'
import type { DocumentViewServerProps } from 'payload'
import { UserFormView } from './UserFormView'

export const CustomUserView: React.FC<DocumentViewServerProps> = (props) => {
  const { doc, initPageResult, routeSegments } = props || {}

  const isCreateSegment = Array.isArray(routeSegments) && routeSegments.includes('create')
  const docID = doc?.id ?? (initPageResult?.docID !== 'create' ? initPageResult?.docID : undefined)
  const isEdit = Boolean(docID && !isCreateSegment)
  const mode = isEdit ? 'edit' : 'create'

  const initialData = doc
    ? {
        id: doc.id,
        firstName: (doc as any).firstName || '',
        lastName: (doc as any).lastName || '',
        email: (doc as any).email || '',
        mobileNumber: (doc as any).mobileNumber || '',
        role: (doc as any).role || 'publisher',
        status: (doc as any).status || 'active',
      }
    : null

  return (
    <UserFormView
      mode={mode}
      initialData={initialData}
      userId={docID ? String(docID) : undefined}
    />
  )
}

export default CustomUserView


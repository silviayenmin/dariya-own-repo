import type { Metadata } from 'next'
import { CustomResetPassword } from '@/components/admin/CustomResetPassword'

export const metadata: Metadata = {
  title: 'Reset Password - Dariya',
  description: 'Set a new secure password for your Dariya administration account.',
}

type Args = {
  params: Promise<{
    token?: string[]
  }>
}

export default async function ResetPage({ params }: Args) {
  const resolvedParams = await params
  const token = resolvedParams.token?.[0]

  return <CustomResetPassword token={token} />
}


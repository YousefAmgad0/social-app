//بيمنع ظهور صفحات التطبيق قبل انتهاء استعادة الجلسة 

import type { PropsWithChildren } from 'react'

import { useRestoreSession } from '@/features/auth/hooks/useRestoreSession'
import AuthLoading from '@/app/components/AuthLoading'

function SessionInitializer({ children }: PropsWithChildren) {
  const { isRestoring } = useRestoreSession()

  if (isRestoring) {
    return <AuthLoading />
  }

  return children
}

export default SessionInitializer

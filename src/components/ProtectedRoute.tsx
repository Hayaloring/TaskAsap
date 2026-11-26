import { Navigate } from 'react-router-dom'
import { type ReactNode } from 'react'
import { useAuth } from '@/context/AuthContext'
import { LoadingPage } from '@/components/Spinner'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingPage />
  if (!user) return <Navigate to="/signin" replace />
  return <>{children}</>
}

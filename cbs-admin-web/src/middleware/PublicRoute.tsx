
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/auth'

export const PublicRoute = ({ children }: { children: React.ReactElement }) => {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated) {
    return <Navigate to="/user/dashboard" replace />
  }

  return <>{children}</>
}

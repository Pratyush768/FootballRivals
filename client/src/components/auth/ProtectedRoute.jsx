import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function ProtectedRoute() {
  const { isAuth } = useAuth()
  const location   = useLocation()

  if (!isAuth) {
    // Send them to login, preserve where they wanted to go
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  return <Outlet />
}

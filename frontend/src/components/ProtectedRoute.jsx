import { Navigate, Outlet } from 'react-router'
import { readUser } from '../auth'

function ProtectedRoute({ role }) {
  const user = readUser()
  if (!user) return <Navigate to="/login" replace />
  if (role && user.ruolo !== role) return <Navigate to="/app" replace />
  return <Outlet />
}

export default ProtectedRoute

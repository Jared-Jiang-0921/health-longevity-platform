import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function SiteAdminOnly({ children }) {
  const { user, loading, getToken } = useAuth()
  const hasToken = Boolean(getToken())

  if (loading && hasToken) {
    return (
      <div className="page-content" aria-busy="true">
        <p>加载中…</p>
      </div>
    )
  }

  if (!user?.site_admin) return <Navigate to="/" replace />

  return children
}

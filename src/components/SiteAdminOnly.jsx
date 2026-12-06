import { useAuth } from '../context/AuthContext'
import NotFoundPage from './NotFoundPage'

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

  if (!user?.site_admin) return <NotFoundPage />

  return children
}

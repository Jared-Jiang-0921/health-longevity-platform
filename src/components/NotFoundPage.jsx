import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="page-content">
      <h1>未找到该页面</h1>
      <p>Page not found.</p>
      <p><Link to="/">返回首页</Link></p>
    </div>
  )
}

/**
 * 长健星图文字标志：墨绿星盘 + 宋体站名。
 * 页头使用内联 SVG，避免旧 PNG 里的蓝绿渐变和「恒悦生国际」字样。
 */
export default function BrandLogo() {
  return (
    <span className="brand-logo">
      <svg
        className="brand-logo-mark"
        viewBox="0 0 48 48"
        width="40"
        height="40"
        aria-hidden="true"
        focusable="false"
      >
        <rect width="48" height="48" rx="12" fill="#1e3a2f" />
        <circle cx="24" cy="24" r="15.2" fill="none" stroke="#a6844a" strokeWidth="1.4" />
        <circle cx="24" cy="24" r="11.4" fill="none" stroke="#d8c49a" strokeWidth="0.6" opacity="0.7" />
        <path
          d="M24 9.2 26.1 21.9 38.8 24 26.1 26.1 24 38.8 21.9 26.1 9.2 24 21.9 21.9 Z"
          fill="#f3eee4"
        />
        <circle cx="24" cy="24" r="2.1" fill="#a6844a" />
      </svg>
      <span className="brand-logo-text">
        <span className="brand-logo-zh">长健星图</span>
        <span className="brand-logo-en">Longevity Atlas</span>
      </span>
    </span>
  )
}

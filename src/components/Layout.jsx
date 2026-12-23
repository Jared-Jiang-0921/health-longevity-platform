import { useEffect, useId, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLocale } from '../context/LocaleContext'
import { canAccess } from '../data/membership'
import { SITE_LEGAL } from '../data/siteLegal'
import { pathWithLocale } from '../lib/localePath'
import BrandLogo from './BrandLogo'
import CookieConsentBanner from './CookieConsentBanner'
import SeoHead from './SeoHead'
import './Layout.css'

/** 顶栏主菜单：首页 + 六大模块（C 端） */
const primaryNavItems = [
  { path: '/', label: { zh: '首页', en: 'Home' } },
  { path: '/solutions', label: { zh: 'AI长寿师', en: 'AI Coach' } },
  { path: '/consult', label: { zh: 'AI咨询', en: 'Consult' } },
  { path: '/products', label: { zh: '长寿产品证据库', en: 'Evidence Library' } },
  { path: '/tcm-prevention', label: { zh: '中医治未病', en: 'Preventive TCM' } },
  { path: '/health-skills', label: { zh: '长寿知识技能', en: 'Health Skills' } },
  { path: '/longevity-news', label: { zh: '前沿医学资讯', en: 'Medical Insights' } },
  { path: '/translation-opportunities', label: { zh: '转化应用机遇', en: 'Commercialization' }, muted: true },
]

const adminFooterItems = [
  { path: '/ops/payment-monitor', label: { zh: '支付巡检', en: 'Payment Monitor' } },
  { path: '/ops/users', label: { zh: '用户管理', en: 'Users Admin' } },
  { path: '/ops/health-questionnaires', label: { zh: '问卷记录', en: 'Questionnaires' } },
  { path: '/ops/consult-reviews', label: { zh: '咨询审核', en: 'Consult Review' } },
  { path: '/ops/consult-quota', label: { zh: '咨询额度', en: 'Consult Quota' } },
  { path: '/ops/consult-feedback', label: { zh: '咨询点踩', en: 'Consult Feedback' } },
  { path: '/ops/consult-improvement', label: { zh: '改进线索', en: 'Improvement clues' } },
  { path: '/ops/consult-knowledge', label: { zh: '咨询知识', en: 'Consult Knowledge' } },
  { path: '/ops/consult-evidence-cards', label: { zh: '证据卡草稿', en: 'Evidence drafts' } },
  { path: '/ops/literature-followup', label: { zh: '文献跟进', en: 'Literature follow-up' } },
]

const I18N = {
  zh: {
    login: '登录',
    register: '注册',
    logout: '退出',
    language: '语言',
    legalAria: '法律条款',
    footerMore: '更多',
    footerDisclaimer:
      '本平台内容仅供健康教育与生活方式参考，不替代专业诊疗、处方或紧急医疗处置；特殊人群（妊娠、儿童、慢病用药者等）请咨询医生。',
    footerMethodology: '证据分级说明',
    footerSources: '来源：临床指南 · PubMed · 注册试验 · 监管公开信息',
    footerContact: '联系',
    footerAbout: '关于本站',
    footerFaq: '常见问题',
    footerMethod: '证据核对',
    footerFavorites: '我的收藏',
    footerPayment: '支付结算',
    footerAccount: '会员信息',
    footerOrg: '企业管理',
    footerAdmin: '站点管理',
    footerTerms: '用户服务协议',
    footerPrivacy: '隐私政策',
    footerHealth: '健康与医疗免责声明',
    footerSale: '销售条款',
    footerHealthData: '健康信息与问卷说明',
    footerCookies: 'Cookie 与类似技术说明',
    menuOpen: '打开菜单',
    menuClose: '关闭菜单',
  },
  en: {
    login: 'Login',
    register: 'Sign up',
    logout: 'Logout',
    language: 'Language',
    legalAria: 'Legal',
    footerMore: 'More',
    footerDisclaimer:
      'Content is for education and lifestyle guidance only—not medical diagnosis or treatment. Consult a clinician for special populations.',
    footerMethodology: 'Evidence grading',
    footerSources: 'Sources: guidelines · PubMed · trials · regulatory disclosures',
    footerContact: 'Contact',
    footerAbout: 'About',
    footerFaq: 'Questions',
    footerMethod: 'How evidence is checked',
    footerFavorites: 'Favorites',
    footerPayment: 'Payment',
    footerAccount: 'Account',
    footerOrg: 'Organization',
    footerAdmin: 'Admin',
    footerTerms: 'Terms of Service',
    footerPrivacy: 'Privacy Policy',
    footerHealth: 'Health Disclaimer',
    footerSale: 'Terms of Sale',
    footerHealthData: 'Health Data Notice',
    footerCookies: 'Cookie Notice',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
  },
}

export default function Layout({ children }) {
  const location = useLocation()
  const { user, logout } = useAuth()
  const { lang, setLang } = useLocale()
  const t = I18N[lang] || I18N.zh
  const isHome = location.pathname === '/'
  const [menuOpen, setMenuOpen] = useState(false)
  const menuId = useId()

  // 顶栏与首页卡片对齐，始终展示模块入口；游客/等级不足由 ProtectedModule 在页内引导
  const visibleNavItems = primaryNavItems

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const switchLang = (next) => {
    const url = pathWithLocale(next, location.pathname, location.search, location.hash)
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`
    if (url !== current) {
      window.location.assign(url)
      return
    }
    setLang(next)
  }

  return (
    <>
      <SeoHead />
      <header className={`site-header site-header--clinical${menuOpen ? ' is-menu-open' : ''}`}>
        <div className="header-inner header-inner--clinical">
          <Link to="/" className="logo" aria-label={SITE_LEGAL.brandName}>
            <BrandLogo />
            <span className="logo-sr">{SITE_LEGAL.brandName}</span>
          </Link>
          <div className="header-actions">
            <div className="header-lang" role="group" aria-label={t.language}>
              <select value={lang} onChange={(e) => switchLang(e.target.value)} aria-label={t.language}>
                <option value="zh">简体中文</option>
                <option value="en">English</option>
              </select>
            </div>
            <span className="nav-auth">
              {user ? (
                <>
                  <Link to="/account" className="header-account-link">
                    {user.name}
                  </Link>
                  <button type="button" className="btn-logout" onClick={logout}>{t.logout}</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="header-auth-link">{t.login}</Link>
                  <Link to="/register" className="header-auth-register">{t.register}</Link>
                </>
              )}
            </span>
            <button
              type="button"
              className="nav-toggle"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span className="nav-toggle-bars" aria-hidden="true" />
              <span className="logo-sr">{menuOpen ? t.menuClose : t.menuOpen}</span>
            </button>
          </div>
          <nav id={menuId} className="nav nav--clinical" aria-label="Main">
            {visibleNavItems.map(({ path, label, muted }) => {
              const active =
                location.pathname === path
                || (path !== '/' && location.pathname.startsWith(path))
              return (
                <Link
                  key={path}
                  to={path}
                  className={[active ? 'active' : '', muted ? 'nav-link--muted' : ''].filter(Boolean).join(' ')}
                >
                  {label[lang] || label.zh}
                </Link>
              )
            })}
          </nav>
        </div>
      </header>
      <main className={`main${isHome ? ' main--home' : ''}`}>{children}</main>
      <footer className="site-footer site-footer--clinical">
        <div className="footer-inner footer-inner--clinical">
          <div className="footer-brand-row">
            <BrandLogo />
            <p className="footer-disclaimer">{t.footerDisclaimer}</p>
          </div>
          <div className="footer-meta-row">
            <Link to="/disclaimer">{t.footerMethodology}</Link>
            <span className="footer-sep">·</span>
            <span className="footer-sources">{t.footerSources}</span>
          </div>
          <p className="footer-contact">
            {lang === 'en' ? `${t.footerContact}: ` : `${t.footerContact}：`}
            <a href={`mailto:${SITE_LEGAL.contactEmail}`}>{SITE_LEGAL.contactEmail}</a>
          </p>
          <nav className="footer-more" aria-label={t.footerMore}>
            <span className="footer-more-label">{t.footerMore}</span>
            {user && canAccess('/favorites', user?.level) ? (
              <Link to="/favorites">{t.footerFavorites}</Link>
            ) : null}
            {canAccess('/payment', user?.level) ? (
              <Link to="/payment">{t.footerPayment}</Link>
            ) : null}
            {user ? (
              <Link to="/account">{t.footerAccount}</Link>
            ) : null}
            {user?.site_admin ? (
              <Link to="/org">{t.footerOrg}</Link>
            ) : null}
          </nav>
          {user?.site_admin ? (
            <nav className="footer-admin" aria-label={t.footerAdmin}>
              {adminFooterItems.map(({ path, label }) => (
                <Link key={path} to={path}>{label[lang] || label.zh}</Link>
              ))}
            </nav>
          ) : null}
          <div className="footer-base">
            <p className="footer-copy">© {SITE_LEGAL.brandName}</p>
            <nav className="footer-legal" aria-label={t.legalAria}>
              <Link to="/about">{t.footerAbout}</Link>
              <span className="footer-sep">·</span>
              <Link to="/faq">{t.footerFaq}</Link>
              <span className="footer-sep">·</span>
              <Link to="/methodology">{t.footerMethod}</Link>
              <span className="footer-sep">·</span>
              <Link to="/terms">{t.footerTerms}</Link>
              <span className="footer-sep">·</span>
              <Link to="/privacy">{t.footerPrivacy}</Link>
              <span className="footer-sep">·</span>
              <Link to="/disclaimer">{t.footerHealth}</Link>
              <span className="footer-sep">·</span>
              <Link to="/legal/sale">{t.footerSale}</Link>
              <span className="footer-sep">·</span>
              <Link to="/legal/health-data">{t.footerHealthData}</Link>
              <span className="footer-sep">·</span>
              <Link to="/legal/cookies">{t.footerCookies}</Link>
            </nav>
          </div>
        </div>
      </footer>
      <CookieConsentBanner />
    </>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLocale } from '../context/LocaleContext'
import './CookieConsentBanner.css'

const STORAGE_KEY = 'hl_cookie_consent_v1'

const COPY = {
  zh: {
    aria: 'Cookie 说明',
    before: '我们使用必要存储（如登录会话）并记录您的选择。详见《',
    cookies: 'Cookie 说明',
    mid: '》与《',
    privacy: '隐私政策',
    after: '》。',
    all: '全部接受',
    essential: '仅必要',
  },
  en: {
    aria: 'Cookie notice',
    before: 'We use strictly necessary storage (e.g. login session) and remember your choice here. See ',
    cookies: 'Cookie Notice',
    mid: ' and ',
    privacy: 'Privacy Policy',
    after: '.',
    all: 'Accept all',
    essential: 'Essential only',
  },
}

export default function CookieConsentBanner() {
  const { lang } = useLocale()
  const t = COPY[lang] || COPY.zh
  const [show, setShow] = useState(false)

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setShow(true)
    } catch {
      setShow(true)
    }
  }, [])

  useEffect(() => {
    if (typeof document === 'undefined') return
    if (show) document.body.classList.add('cookie-banner-visible')
    else document.body.classList.remove('cookie-banner-visible')
    return () => document.body.classList.remove('cookie-banner-visible')
  }, [show])

  const save = (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      /* ignore */
    }
    setShow(false)
  }

  if (!show) return null

  return (
    <div className="cookie-banner" role="dialog" aria-label={t.aria}>
      <div className="cookie-banner-inner">
        <p className="cookie-banner-text">
          {t.before}
          <Link to="/legal/cookies">{t.cookies}</Link>
          {t.mid}
          <Link to="/privacy">{t.privacy}</Link>
          {t.after}
        </p>
        <div className="cookie-banner-actions">
          <button type="button" className="cookie-banner-btn primary" onClick={() => save('all')}>
            {t.all}
          </button>
          <button type="button" className="cookie-banner-btn" onClick={() => save('essential')}>
            {t.essential}
          </button>
        </div>
      </div>
    </div>
  )
}

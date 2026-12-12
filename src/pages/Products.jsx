import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PRODUCT_CATEGORIES, PRODUCTS } from '../data/products'
import { getProductsEvidenceCopy } from '../data/productsEvidenceLibraryI18n'
import { useLocale } from '../context/LocaleContext'
import { useAuth } from '../context/AuthContext'
import { shouldShowMembershipBadge } from '../data/membership'
import { getMembershipLevelLabel } from '../i18n/terms'
import { getUi } from '../i18n/ui'
import '../styles/membership-badge.css'
import { pickCatalogLocale, pickSkuLocale } from '../lib/productCatalogLocale'
import { categoryDisplayLabel, hasChinese, productChrome, staticProductDisplay, unitDisplay } from '../data/productLocale'
import ProductCatalogImage from '../components/ProductCatalogImage'
import ProductEvidenceWorkbench from '../components/ProductEvidenceWorkbench'
import ProductCatalogAdmin from '../components/ProductCatalogAdmin'
import ModuleAccessHint from '../components/ModuleAccessHint'
import IngredientEvidenceLinks from '../components/IngredientEvidenceLinks'
import ModulePageHero from '../components/ModulePageHero'
import './Products.css'

function formatPriceSymbol(currency) {
  const c = String(currency || 'CNY').toUpperCase()
  if (c === 'CNY') return '¥'
  if (c === 'USD') return '$'
  if (c === 'EUR') return '€'
  return `${c} `
}

export default function Products() {
  const { lang } = useLocale()
  const { user, getToken } = useAuth()
  const isAdmin = Boolean(user?.site_admin)
  const ui = getUi(lang)
  const ev = getProductsEvidenceCopy(lang)
  const originLabel = { zh: '产地', en: 'Origin' }[lang] || '产地'
  const catalogLoadError = lang === 'en'
    ? 'The product catalog did not load. Open this page again later.'
    : '商品目录暂时没有加载出来。请稍后再打开这一页。'
  const catalogEmpty = lang === 'en'
    ? 'Nothing is listed in this category yet.'
    : '这一类还没有上架商品。'
  const chrome = productChrome(lang)

  const [activeCategory, setActiveCategory] = useState(PRODUCT_CATEGORIES[0]?.id || 'supplement')
  const [catalogItems, setCatalogItems] = useState([])
  const [catalogError, setCatalogError] = useState(false)
  const [catalogReady, setCatalogReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const headers = {}
        const token = getToken?.()
        if (token) headers.Authorization = `Bearer ${token}`
        const res = await fetch(`/api/product-catalog?ts=${Date.now()}`, {
          cache: 'no-store',
          headers,
        })
        const data = await res.json().catch(() => ({}))
        if (cancelled) return
        if (!res.ok || !Array.isArray(data.items)) {
          setCatalogItems([])
          setCatalogError(true)
          setCatalogReady(true)
          return
        }
        setCatalogError(false)
        setCatalogItems(data.items)
        setCatalogReady(true)
      } catch {
        if (!cancelled) {
          setCatalogItems([])
          setCatalogError(true)
          setCatalogReady(true)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [getToken])

  const mergedForCategory = useMemo(() => {
    const fromDb = catalogItems
      .filter((row) => row.category === activeCategory)
      .map((row) => {
        const loc = pickCatalogLocale(row, lang)
        const unit = unitDisplay(row.unit || '件', lang)
        const skuZh = (row.skus || []).some((sku) => hasChinese(pickSkuLocale(sku, lang)))
        return {
          id: row.id,
          title: loc.title,
          category: row.category,
          price: Number(row.price_amount),
          currency: row.currency || 'CNY',
          desc: loc.desc,
          unit,
          origin: loc.origin,
          catalog: true,
          gallery_count: row.gallery_count || 0,
          skus: row.skus || [],
          can_view: row.can_view !== false,
          required_level: row.required_level,
          content_level: row.content_level,
          zhOnly: Boolean(loc.zhOnly) || skuZh || (lang !== 'zh' && hasChinese(unit)),
        }
      })
    const staticList = isAdmin
      ? PRODUCTS.filter((p) => p.category === activeCategory).map((p) => {
          const view = staticProductDisplay(p, lang)
          return {
            ...p,
            title: view.title,
            desc: view.desc,
            unit: view.unit,
            origin: '',
            catalog: false,
            gallery_count: 0,
            skus: [],
            zhOnly: view.zhOnly,
          }
        })
      : []
    return [...fromDb, ...staticList]
  }, [catalogItems, activeCategory, lang, isAdmin])

  useEffect(() => {
    const selected = PRODUCT_CATEGORIES.find((c) => c.id === activeCategory)
    window.dispatchEvent(new CustomEvent('module-category-change', {
      detail: {
        moduleKey: 'products',
        categoryId: activeCategory,
        categoryLabel: selected?.label || '',
      },
    }))
  }, [activeCategory])

  return (
    <div className="page-products">
      <ModulePageHero path="/products" title={ev.title}>
        <p className="module-page-hero-line">{ev.bannerLine}</p>
      </ModulePageHero>
      <p className="module-page-lead">{ev.lead}</p>

      <aside className="products-role-disclaimer page-callout page-callout--warn" role="note">
        <p>{ev.roleDisclaimer}</p>
      </aside>

      <section className="categories">
        <div className="category-tabs">
          {PRODUCT_CATEGORIES.map(({ id }) => (
            <button
              key={id}
              className={activeCategory === id ? 'active' : ''}
              onClick={() => setActiveCategory(id)}
            >
              {categoryDisplayLabel(id, lang)}
            </button>
          ))}
        </div>
      </section>

      <section className="product-list">
        {catalogError ? (
          <p className="product-catalog-error" role="alert">{catalogLoadError}</p>
        ) : null}
        {!catalogError && catalogReady && mergedForCategory.length === 0 ? (
          <p className="product-catalog-empty">{catalogEmpty}</p>
        ) : null}
        <div className="product-grid content-card-grid">
          {mergedForCategory.map((product) => {
            const canView = product.can_view !== false
            const showBadge = shouldShowMembershipBadge(product.required_level)
            const badgeLevel = product.content_level || product.required_level
            return (
            <article key={String(product.id)} className="product-card content-card">
              <div className="product-card-visual">
                {canView ? (
                  <ProductCatalogImage
                    productId={product.catalog ? product.id : ''}
                    galleryCount={product.gallery_count}
                    slot={0}
                    className="product-card-img"
                    alt={product.title}
                  />
                ) : (
                  <div className="product-card-img product-card-img-locked" aria-hidden="true" />
                )}
              </div>
              <div className="product-info">
                <span className="product-category">
                  {categoryDisplayLabel(product.category, lang)}
                  {product.catalog ? <span className="product-badge-managed"> {chrome.listed}</span> : null}
                  {showBadge ? (
                    <span className={`membership-badge membership-${badgeLevel}`}>
                      {getMembershipLevelLabel(badgeLevel, lang)}
                    </span>
                  ) : null}
                </span>
                <h3>{product.title}</h3>
                {product.zhOnly ? <p className="product-zh-only">{chrome.zhOnly}</p> : null}
                {canView ? (
                  <>
                    <p>{product.desc}</p>
                    {product.skus?.length ? (
                      <p className="product-sku-hint">{product.skus.length} SKU</p>
                    ) : null}
                    {product.origin ? (
                      <p className="product-origin"><span className="product-origin-label">{originLabel}</span>{product.origin}</p>
                    ) : null}
                  </>
                ) : null}
              </div>
              <div className="product-footer">
                {canView ? (
                  <span className="product-price">
                    {formatPriceSymbol(product.currency)}{product.price}
                    <small>/{product.unit}</small>
                  </span>
                ) : (
                  <span className="product-price product-price-locked">—</span>
                )}
                <Link to={`/products/${product.id}`} className="btn-detail">
                  {ui.details}
                </Link>
              </div>
            </article>
            )
          })}
        </div>
      </section>

      <section className="products-header">
        <ProductEvidenceWorkbench />
        <IngredientEvidenceLinks lang={lang} />
        <section className="products-reg-block" aria-labelledby="products-cn-reg">
          <h2 id="products-cn-reg" className="products-reg-heading">{ev.cnRegTitle}</h2>
          <p>{ev.cnRegBody}</p>
        </section>
        <section className="products-reg-block" aria-labelledby="products-intl-reg">
          <h2 id="products-intl-reg" className="products-reg-heading">{ev.intlTitle}</h2>
          <p>{ev.intlBody}</p>
        </section>
        <section className="products-reg-block" aria-labelledby="products-check">
          <h2 id="products-check" className="products-reg-heading">{ev.checkTitle}</h2>
          <p>{ev.checkIntro}</p>
          {ev.checkSteps.map((step) => (
            <article key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </section>
        <section className="products-reg-block" aria-labelledby="products-scoring">
          <h2 id="products-scoring" className="products-reg-heading">{ev.scoringTitle}</h2>
          <dl>
            {ev.scoringRows.map((row) => (
              <div key={row.dimension}>
                <dt>{row.dimension}</dt>
                <dd>{row.explain}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="products-reg-block" aria-labelledby="products-boundary">
          <h2 id="products-boundary" className="products-reg-heading">{ev.boundaryTitle}</h2>
          <p>{ev.boundaryBody}</p>
          <p><Link to={ev.pilotPath}>{ev.pilotLabel}</Link></p>
          <p><Link to={ev.secondPilotPath}>{ev.secondPilotLabel}</Link></p>
          <p><Link to={ev.thirdPilotPath}>{ev.thirdPilotLabel}</Link></p>
          <p><Link to={ev.fourthPilotPath}>{ev.fourthPilotLabel}</Link></p>
          <p><Link to={ev.fifthPilotPath}>{ev.fifthPilotLabel}</Link></p>
        </section>
      </section>

      {isAdmin ? null : <ModuleAccessHint moduleKey="products" className="module-access-hint--page-end" />}
      {isAdmin ? <ProductCatalogAdmin getToken={getToken} /> : null}
    </div>
  )
}

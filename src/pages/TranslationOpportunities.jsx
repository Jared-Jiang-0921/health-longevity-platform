import './TranslationOpportunities.css'
import { useAuth } from '../context/AuthContext'
import { useLocale } from '../context/LocaleContext'
import { getTranslationOpportunitiesModuleCopy } from '../data/translationOpportunitiesModuleI18n'
import ModulePageHero from '../components/ModulePageHero'

export default function TranslationOpportunities() {
  const { lang } = useLocale()
  const { user } = useAuth()
  const isAdmin = Boolean(user?.site_admin)
  const mod = getTranslationOpportunitiesModuleCopy(lang)

  return (
    <div className="page-translation-opportunities">
      <ModulePageHero path="/translation-opportunities" title={mod.title}>
        <p className="module-page-hero-line">{mod.bannerLine}</p>
      </ModulePageHero>

      <section className="opportunities-header">
        <p className="module-page-lead">{mod.audience}</p>
        <p className="opportunities-core">{mod.core}</p>

        {isAdmin ? null : (
          <section className="opportunities-plan" aria-labelledby="opportunities-plan-heading">
            <h2 id="opportunities-plan-heading" className="opportunities-section-title">{mod.planTitle}</h2>
            <ul>
              {mod.columnRows.map((row) => (
                <li key={row.column}>
                  <span>{row.column}</span>
                  <span className="opportunities-plan-status">{mod.planUnread}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {isAdmin ? (
          <>
            <section className="opportunities-columns" aria-labelledby="opportunities-columns-heading">
              <h2 id="opportunities-columns-heading" className="opportunities-section-title">{mod.columnsTitle}</h2>
              <div className="opportunities-table-wrap">
                <table className="opportunities-columns-table">
                  <thead>
                    <tr>
                      <th scope="col">{mod.colColumn}</th>
                      <th scope="col">{mod.colContent}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mod.columnRows.map((row) => (
                      <tr key={row.column}>
                        <td>{row.column}</td>
                        <td>{row.content}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="opportunities-monetization" aria-labelledby="opportunities-money-heading">
              <h2 id="opportunities-money-heading" className="opportunities-section-title">{mod.monetizationTitle}</h2>
              <p className="opportunities-monetization-body">{mod.monetizationBody}</p>
            </section>
          </>
        ) : null}
      </section>

      {isAdmin ? (
        <section className="opportunities-body">
          <p className="opportunities-assets-note">{mod.assetsNote}</p>
        </section>
      ) : null}
    </div>
  )
}

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useLocale } from '../context/LocaleContext'
import {
  fetchLiteratureAlerts,
  fetchLiteratureMonitorRuns,
  fetchLiteratureTopics,
  runLiteratureIntegrity,
  runLiteratureMonitor,
  updateLiteratureTopic,
} from '../lib/consultApi'
import './AdminUsers.css'

export default function AdminLiteratureFollowup() {
  const { lang } = useLocale()
  const zh = lang !== 'en'
  const { user, loading: authLoading, getToken } = useAuth()
  const [siteAdminToken, setSiteAdminToken] = useState(() =>
    (typeof localStorage !== 'undefined' ? localStorage.getItem('site_admin_token') || '' : ''),
  )
  const [topics, setTopics] = useState([])
  const [drafts, setDrafts] = useState({})
  const [runs, setRuns] = useState([])
  const [alerts, setAlerts] = useState({ registry: [], candidates: [] })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  const token = getToken()
  const headers = useMemo(() => {
    const next = { Authorization: `Bearer ${token}` }
    const extra = siteAdminToken.trim()
    if (extra) next['x-site-admin-token'] = extra
    return next
  }, [siteAdminToken, token])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [topicData, runData, alertData] = await Promise.all([
        fetchLiteratureTopics(headers),
        fetchLiteratureMonitorRuns(headers),
        fetchLiteratureAlerts(headers),
      ])
      setTopics(Array.isArray(topicData.items) ? topicData.items : [])
      setRuns(Array.isArray(runData.items) ? runData.items : [])
      setAlerts(alertData || { registry: [], candidates: [] })
    } catch (err) {
      setError(err.message || (zh ? '加载失败' : 'Failed to load'))
    } finally {
      setLoading(false)
    }
  }, [headers, zh])

  useEffect(() => {
    if (!authLoading && user) load()
  }, [authLoading, load, user])

  async function saveTopic(row) {
    const draft = drafts[row.id] || {}
    setError('')
    try {
      await updateLiteratureTopic(headers, row.id, {
        name_zh: draft.name_zh == null ? row.name_zh : draft.name_zh,
        terms_zh: draft.terms_zh == null ? (row.terms_zh || []).join('，') : draft.terms_zh,
        terms_en: draft.terms_en == null ? (row.terms_en || []).join(', ') : draft.terms_en,
        evidence_page_path: draft.evidence_page_path == null ? row.evidence_page_path || '' : draft.evidence_page_path,
        enabled: draft.enabled == null ? row.enabled : draft.enabled,
      })
      setNotice(zh ? '已记下检索词修改。监测开关默认关闭，启用前请先确认英文检索式。' : 'Search terms saved. The monitor stays off until enabled.')
      await load()
    } catch (err) {
      setError(err.message || (zh ? '保存失败' : 'Could not save'))
    }
  }

  async function run(kind) {
    setError('')
    setNotice('')
    try {
      const result = kind === 'integrity' ? await runLiteratureIntegrity(headers) : await runLiteratureMonitor(headers)
      setNotice(zh
        ? `已手动运行。新增 ${result.added || 0} 条，顺延 ${result.held || 0} 条。`
        : `Manual run finished. Added ${result.added || 0}, held ${result.held || 0}.`)
      await load()
    } catch (err) {
      setError(err.message || (zh ? '运行失败' : 'Run failed'))
    }
  }

  const registryAlerts = Array.isArray(alerts.registry) ? alerts.registry : []
  const candidateAlerts = Array.isArray(alerts.candidates) ? alerts.candidates : []

  return (
    <div className="page-content admin-users-page">
      <h1>{zh ? '文献跟进' : 'Literature follow-up'}</h1>
      <p>
        {zh
          ? '每周监测和撤稿检查只生成待审记录。英文检索式确认前，主题保持停用。定时任务在 CONSULT_LIT_MONITOR 或 CONSULT_LIT_INTEGRITY 打开之前不会运行。这些操作不改变回答。'
          : 'Weekly monitoring and integrity checks only create review records. Topics stay disabled until the English search terms are confirmed. Scheduled jobs stay idle until their switches are on. None of this changes answers.'}
      </p>
      <p>
        <input
          type="password"
          value={siteAdminToken}
          onChange={(e) => {
            const value = e.target.value
            setSiteAdminToken(value)
            try {
              if (value.trim()) localStorage.setItem('site_admin_token', value.trim())
              else localStorage.removeItem('site_admin_token')
            } catch { /* ignore */ }
          }}
          autoComplete="off"
          placeholder={zh ? '整站管理 Token（可选）' : 'Site admin token (optional)'}
        />
        {' '}
        <button type="button" className="admin-users-btn" onClick={() => run('monitor')} disabled={loading}>
          {zh ? '手动运行监测' : 'Run monitor'}
        </button>
        {' '}
        <button type="button" className="admin-users-btn secondary" onClick={() => run('integrity')} disabled={loading}>
          {zh ? '手动检查撤稿' : 'Check integrity'}
        </button>
      </p>
      {notice ? <p role="status">{notice}</p> : null}
      {error ? <p className="chat-error" role="alert">{error}</p> : null}
      <h2>{zh ? '主题清单' : 'Topics'}</h2>
      <div className="admin-users-table-wrap">
        <table className="admin-users-table">
          <thead>
            <tr>
              <th>{zh ? '主题' : 'Topic'}</th>
              <th>{zh ? '检索词' : 'Terms'}</th>
              <th>{zh ? '证据页' : 'Evidence page'}</th>
              <th>{zh ? '启用' : 'Enabled'}</th>
            </tr>
          </thead>
          <tbody>
            {topics.map((row) => {
              const draft = drafts[row.id] || {}
              const value = (key, fallback) => (draft[key] == null ? fallback : draft[key])
              return (
                <tr key={row.id}>
                  <td>
                    <div>{row.slug}</div>
                    <input
                      value={value('name_zh', row.name_zh || '')}
                      onChange={(e) => setDrafts((prev) => ({ ...prev, [row.id]: { ...draft, name_zh: e.target.value } }))}
                    />
                    <div>{row.last_searched_at ? String(row.last_searched_at) : (zh ? '尚未检索' : 'Not searched')}</div>
                  </td>
                  <td>
                    <textarea
                      value={value('terms_zh', (row.terms_zh || []).join('，'))}
                      onChange={(e) => setDrafts((prev) => ({ ...prev, [row.id]: { ...draft, terms_zh: e.target.value } }))}
                    />
                    <textarea
                      value={value('terms_en', (row.terms_en || []).join(', '))}
                      onChange={(e) => setDrafts((prev) => ({ ...prev, [row.id]: { ...draft, terms_en: e.target.value } }))}
                    />
                  </td>
                  <td>
                    <input
                      value={value('evidence_page_path', row.evidence_page_path || '')}
                      onChange={(e) => setDrafts((prev) => ({ ...prev, [row.id]: { ...draft, evidence_page_path: e.target.value } }))}
                    />
                  </td>
                  <td>
                    <input
                      type="checkbox"
                      checked={Boolean(value('enabled', row.enabled))}
                      onChange={(e) => setDrafts((prev) => ({ ...prev, [row.id]: { ...draft, enabled: e.target.checked } }))}
                    />
                    <button type="button" className="admin-users-btn small" onClick={() => saveTopic(row)}>
                      {zh ? '保存' : 'Save'}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <h2>{zh ? '撤稿或更正提醒' : 'Retraction and correction alerts'}</h2>
      {!registryAlerts.length && !candidateAlerts.length ? <p>{zh ? '目前没有提醒。' : 'No alerts.'}</p> : null}
      <ul>
        {registryAlerts.map((row) => (
          <li key={row.id}>{row.pmid} {row.title} · {row.integrity_status} · {row.last_checked_at || ''}</li>
        ))}
        {candidateAlerts.map((row) => (
          <li key={row.id}>{row.pmid} {row.title} · {row.integrity_flag}</li>
        ))}
      </ul>
      <h2>{zh ? '运行记录' : 'Runs'}</h2>
      <ul>
        {runs.map((row) => (
          <li key={row.id}>
            {row.kind} · {row.trigger} · {row.started_at}
            {row.error ? ` · ${row.error}` : ''}
            {row.summary?.added != null ? ` · added ${row.summary.added}` : ''}
          </li>
        ))}
      </ul>
    </div>
  )
}

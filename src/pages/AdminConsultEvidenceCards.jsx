import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useLocale } from '../context/LocaleContext'
import { fetchEvidenceCards, updateEvidenceCard } from '../lib/consultApi'
import { EVIDENCE_CARD_STATUSES, buildEvidenceCardPatch } from '../lib/consultLiterature'
import './AdminUsers.css'

const STATUS_LABEL = {
  draft: '草稿',
  in_review: '复核中',
  approved_not_active: '已复核，未生效',
  rejected: '拒绝',
}

export default function AdminConsultEvidenceCards() {
  const { lang } = useLocale()
  const zh = lang !== 'en'
  const { user, loading: authLoading, getToken } = useAuth()
  const [siteAdminToken, setSiteAdminToken] = useState(() =>
    (typeof localStorage !== 'undefined' ? localStorage.getItem('site_admin_token') || '' : ''),
  )
  const [items, setItems] = useState([])
  const [drafts, setDrafts] = useState({})
  const [error, setError] = useState('')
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
      const data = await fetchEvidenceCards(headers)
      setItems(Array.isArray(data.items) ? data.items : [])
    } catch (err) {
      setError(err.message || (zh ? '加载失败' : 'Failed to load'))
    } finally {
      setLoading(false)
    }
  }, [headers, zh])

  useEffect(() => {
    if (!authLoading && user) load()
  }, [authLoading, load, user])

  async function save(row) {
    const draft = drafts[row.id] || {}
    setError('')
    try {
      const patch = buildEvidenceCardPatch({ ...row, ...draft })
      await updateEvidenceCard(headers, row.id, patch)
      await load()
    } catch (err) {
      setError(err.message || (zh ? '保存失败' : 'Could not save'))
    }
  }

  return (
    <div className="page-content admin-users-page">
      <h1>{zh ? '证据卡草稿' : 'Evidence card drafts'}</h1>
      <p>
        {zh
          ? '草稿，未进入回答。保存不会写入咨询检索库，也不会改变回答。'
          : 'Draft. Not used in answers. Saving does not write the retrieval store or change answers.'}
      </p>
      <p>
        <label>
          {zh ? '整站管理 Token（可选）' : 'Site admin token (optional)'}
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
            style={{ marginLeft: '0.5rem', minWidth: '16rem' }}
          />
        </label>
        {' '}
        <button type="button" className="admin-users-btn secondary" onClick={load} disabled={loading}>
          {zh ? '刷新' : 'Refresh'}
        </button>
      </p>
      {error ? <p className="chat-error" role="alert">{error}</p> : null}
      <div className="admin-users-table-wrap">
        <table className="admin-users-table">
          <thead>
            <tr>
              <th>{zh ? '文献' : 'Paper'}</th>
              <th>{zh ? '人群 / 干预 / 终点' : 'Population / intervention / outcomes'}</th>
              <th>{zh ? '原文结果与限度' : 'Quoted result and limits'}</th>
              <th>{zh ? '状态' : 'Status'}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => {
              const draft = drafts[row.id] || {}
              const value = (key) => (draft[key] == null ? row[key] || '' : draft[key])
              const set = (key, next) => setDrafts((prev) => ({ ...prev, [row.id]: { ...draft, [key]: next } }))
              return (
                <tr key={row.id}>
                  <td>
                    <div>{row.title}</div>
                    <div>{row.pmid ? `PMID ${row.pmid}` : ''} {row.doi ? `DOI ${row.doi}` : ''}</div>
                    <div>{row.topic_slug} · v{row.version}</div>
                  </td>
                  <td>
                    <input value={value('population')} placeholder={zh ? '人群' : 'Population'} onChange={(e) => set('population', e.target.value)} />
                    <input value={value('intervention')} placeholder={zh ? '干预' : 'Intervention'} onChange={(e) => set('intervention', e.target.value)} />
                    <input value={value('outcomes')} placeholder={zh ? '终点' : 'Outcomes'} onChange={(e) => set('outcomes', e.target.value)} />
                  </td>
                  <td>
                    <textarea value={value('main_result_quote')} placeholder={zh ? '主要结果原文' : 'Quoted result'} onChange={(e) => set('main_result_quote', e.target.value)} />
                    <textarea value={value('limitations')} placeholder={zh ? '限度' : 'Limitations'} onChange={(e) => set('limitations', e.target.value)} />
                  </td>
                  <td>
                    <select value={value('status') || 'draft'} onChange={(e) => set('status', e.target.value)}>
                      {EVIDENCE_CARD_STATUSES.map((status) => (
                        <option key={status} value={status}>{zh ? STATUS_LABEL[status] : status}</option>
                      ))}
                    </select>
                    <button type="button" className="admin-users-btn small" onClick={() => save(row)}>
                      {zh ? '保存草稿' : 'Save draft'}
                    </button>
                  </td>
                </tr>
              )
            })}
            {!loading && !items.length ? (
              <tr><td colSpan={4}>{zh ? '还没有证据卡草稿。' : 'No drafts yet.'}</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  )
}

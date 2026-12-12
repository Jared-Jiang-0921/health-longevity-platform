import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useLocale } from '../context/LocaleContext'
import { activateEvidenceCard, fetchEvidenceCards, updateEvidenceCard, withdrawEvidenceCard } from '../lib/consultApi'
import { EVIDENCE_CARD_STATUSES, buildEvidenceCardPatch } from '../lib/consultLiterature'
import './AdminUsers.css'

const STATUS_LABEL = {
  draft: '草稿',
  in_review: '复核中',
  approved_not_active: '已复核，未生效',
  rejected: '拒绝',
  active: '已生效',
  withdrawn: '已撤下',
  superseded: '已被替代',
}

const LOCKED = new Set(['active', 'withdrawn', 'superseded'])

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
  const [checks, setChecks] = useState({})
  const [preview, setPreview] = useState(null)
  const [withdrawReason, setWithdrawReason] = useState({})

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

  function boxFor(id) {
    return checks[id] || { quote: false, checked: false, supersede: false }
  }

  async function activate(row, confirm) {
    const box = boxFor(row.id)
    setError('')
    try {
      const result = await activateEvidenceCard(headers, row.id, {
        quoteConfirmed: box.quote === true,
        addToChecked: box.checked === true,
        supersede: box.supersede === true,
        confirm,
      })
      if (!confirm) setPreview({ id: row.id, ...(result.preview || {}) })
      else {
        setPreview(null)
        await load()
      }
    } catch (err) {
      setError(err.message || (zh ? '生效失败，卡片仍未生效' : 'Activation failed; the card stays inactive'))
    }
  }

  async function withdraw(row) {
    const reason = String(withdrawReason[row.id] || '').trim()
    setError('')
    try {
      await withdrawEvidenceCard(headers, row.id, reason)
      await load()
    } catch (err) {
      setError(err.message || (zh ? '撤下失败' : 'Could not withdraw'))
    }
  }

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
          ? '草稿不会进入回答。只有已复核的卡片可以单独确认生效。生产检索开关关闭时，确认生效会被拒绝，不会写入检索库。生效后的来源会标成证据卡，并带上 PMID 或 DOI。'
          : 'Drafts are not used in answers. Only a reviewed card can be activated, one at a time. While the retrieval switch is off, activation is refused and nothing is written. An active card is labeled as an evidence card with its PMID or DOI.'}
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
                    <textarea value={value('en_main_result_quote')} placeholder={zh ? '英文结果原文（可选，不自动翻译）' : 'English result, only if you write it'} onChange={(e) => set('en_main_result_quote', e.target.value)} />
                    <textarea value={value('en_limitations')} placeholder={zh ? '英文限度' : 'English limits'} onChange={(e) => set('en_limitations', e.target.value)} />
                    <label>
                      <input
                        type="checkbox"
                        checked={value('en_confirmed') === true}
                        onChange={(e) => set('en_confirmed', e.target.checked)}
                      />
                      {zh ? ' 英文稿已由审核人确认' : ' English text confirmed by the reviewer'}
                    </label>
                  </td>
                  <td>
                    {LOCKED.has(row.status) ? (
                      <div>{zh ? STATUS_LABEL[row.status] || row.status : row.status}</div>
                    ) : (
                      <select value={value('status') || 'draft'} onChange={(e) => set('status', e.target.value)}>
                        {EVIDENCE_CARD_STATUSES.map((status) => (
                          <option key={status} value={status}>{zh ? STATUS_LABEL[status] : status}</option>
                        ))}
                      </select>
                    )}
                    {LOCKED.has(row.status) ? null : (
                      <button type="button" className="admin-users-btn small" onClick={() => save(row)}>
                        {zh ? '保存草稿' : 'Save draft'}
                      </button>
                    )}
                    {row.status === 'approved_not_active' ? (
                      <div>
                        <label>
                          <input
                            type="checkbox"
                            checked={boxFor(row.id).quote}
                            onChange={(e) => setChecks((prev) => ({ ...prev, [row.id]: { ...boxFor(row.id), quote: e.target.checked } }))}
                          />
                          {zh ? ' 引文与摘要一致（人工确认）' : ' Quote matches the abstract'}
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            checked={boxFor(row.id).checked}
                            onChange={(e) => setChecks((prev) => ({ ...prev, [row.id]: { ...boxFor(row.id), checked: e.target.checked } }))}
                          />
                          {zh ? ' 加入已核对引文名单（默认不加入）' : ' Add to the checked list (off by default)'}
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            checked={boxFor(row.id).supersede}
                            onChange={(e) => setChecks((prev) => ({ ...prev, [row.id]: { ...boxFor(row.id), supersede: e.target.checked } }))}
                          />
                          {zh ? ' 替代已生效的旧证据卡（默认保留两张）' : ' Supersede an older active card'}
                        </label>
                        <button type="button" className="admin-users-btn small secondary" onClick={() => activate(row, false)}>
                          {zh ? '预览生效' : 'Preview'}
                        </button>
                        <button type="button" className="admin-users-btn small" onClick={() => activate(row, true)}>
                          {zh ? '确认生效' : 'Activate'}
                        </button>
                        {preview?.id === row.id ? (
                          <pre>{preview.text || (zh ? '还不能生效' : 'Not ready')}</pre>
                        ) : null}
                      </div>
                    ) : null}
                    {row.status === 'active' ? (
                      <div>
                        <input
                          value={withdrawReason[row.id] || ''}
                          placeholder={zh ? '撤下原因' : 'Withdraw reason'}
                          onChange={(e) => setWithdrawReason((prev) => ({ ...prev, [row.id]: e.target.value }))}
                        />
                        <button type="button" className="admin-users-btn small" onClick={() => withdraw(row)}>
                          {zh ? '撤下' : 'Withdraw'}
                        </button>
                      </div>
                    ) : null}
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

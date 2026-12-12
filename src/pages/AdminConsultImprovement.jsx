import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useLocale } from '../context/LocaleContext'
import {
  fetchConsultImprovementItems,
  fetchConsultImprovementWeekly,
  reviewConsultImprovementItem,
  transferImprovementItem,
} from '../lib/consultApi'
import { TOPIC_SLUGS, buildImprovementTransferBody } from '../lib/consultLiterature'
import './AdminUsers.css'

const DECISIONS = [
  ['add_literature', '补文献'],
  ['fix_retrieval', '改检索'],
  ['fix_citation_audit', '改引文审计规则'],
  ['fix_communication', '改沟通写法'],
  ['reject', '不采纳'],
]

const SIGNALS = {
  downvote: '点踩',
  helpful: '有帮助',
  citation_audit: '引文审计',
  clarify: '追问',
  user_correction: '用户指出错误',
}

export default function AdminConsultImprovement() {
  const { lang } = useLocale()
  const zh = lang !== 'en'
  const { user, loading: authLoading, getToken } = useAuth()
  const [siteAdminToken, setSiteAdminToken] = useState(() =>
    (typeof localStorage !== 'undefined' ? localStorage.getItem('site_admin_token') || '' : ''),
  )
  const [tab, setTab] = useState('weekly')
  const [weekly, setWeekly] = useState(null)
  const [items, setItems] = useState([])
  const [status, setStatus] = useState('pending')
  const [signal, setSignal] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [drafts, setDrafts] = useState({})
  const [transfers, setTransfers] = useState({})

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
      if (tab === 'weekly') {
        setWeekly(await fetchConsultImprovementWeekly(headers))
      } else {
        const data = await fetchConsultImprovementItems(headers, { status, signal, limit: 50, offset: 0 })
        setItems(Array.isArray(data.items) ? data.items : [])
      }
    } catch (err) {
      setError(err.message || (zh ? '加载失败' : 'Failed to load'))
    } finally {
      setLoading(false)
    }
  }, [headers, signal, status, tab, zh])

  useEffect(() => {
    if (!authLoading && user) load()
  }, [authLoading, user, load])

  async function transfer(row) {
    const form = transfers[row.id] || {}
    setError('')
    try {
      const body = buildImprovementTransferBody(form)
      await transferImprovementItem(headers, row.id, body)
      await load()
    } catch (err) {
      setError(err.message || (zh ? '转入失败' : 'Could not transfer'))
    }
  }

  async function save(id) {
    const draft = drafts[id] || {}
    if (!draft.decision) return
    setError('')
    try {
      await reviewConsultImprovementItem(headers, id, { decision: draft.decision, note: draft.note || '' })
      await load()
    } catch (err) {
      setError(err.message || (zh ? '保存失败' : 'Could not save'))
    }
  }

  return (
    <div className="page-content admin-users-page">
      <h1>{zh ? '咨询改进线索' : 'Consult improvement clues'}</h1>
      <p>
        {zh
          ? '这里只收集脱敏摘要，供人工查看。记下审核结论不会改变回答、提示词或知识库。'
          : 'This list only collects de-identified excerpts. Saving a decision does not change answers, prompts, or the knowledge base.'}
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
      </p>
      <p>
        <button type="button" className={`admin-users-btn ${tab === 'weekly' ? '' : 'secondary'}`} onClick={() => setTab('weekly')}>
          {zh ? '每周归并' : 'Weekly'}
        </button>
        {' '}
        <button type="button" className={`admin-users-btn ${tab === 'items' ? '' : 'secondary'}`} onClick={() => setTab('items')}>
          {zh ? '线索明细' : 'Items'}
        </button>
        {' '}
        <button type="button" className="admin-users-btn secondary" onClick={load} disabled={loading}>
          {zh ? '刷新' : 'Refresh'}
        </button>
      </p>
      {error ? <p className="chat-error" role="alert">{error}</p> : null}
      {tab === 'weekly' ? (
        <div className="admin-users-table-wrap">
          <p>{weekly?.week ? `${zh ? '上一周' : 'Previous week'} ${weekly.week}` : ''}</p>
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>{zh ? '主题' : 'Topic'}</th>
                <th>{zh ? '类型' : 'Type'}</th>
                <th>{zh ? '次数' : 'Count'}</th>
                <th>{zh ? '信号' : 'Signals'}</th>
                <th>{zh ? '来源编号' : 'Source ids'}</th>
              </tr>
            </thead>
            <tbody>
              {(weekly?.groups || []).map((row) => (
                <tr key={`${row.topic}-${row.issueType}`}>
                  <td>{row.topic}</td>
                  <td>{row.issueType}</td>
                  <td>{row.count}</td>
                  <td>{(row.signals || []).map((item) => SIGNALS[item] || item).join('、')}</td>
                  <td>{(row.sourceIds || []).join('；')}</td>
                </tr>
              ))}
              {!loading && !(weekly?.groups || []).length ? (
                <tr><td colSpan={5}>{zh ? '上一周没有线索。' : 'No clues last week.'}</td></tr>
              ) : null}
            </tbody>
          </table>
          {weekly?.hidden ? <p>{zh ? `其余 ${weekly.hidden} 组已折叠。` : `${weekly.hidden} more groups are folded.`}</p> : null}
        </div>
      ) : (
        <>
          <p>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="pending">{zh ? '待审' : 'Pending'}</option>
              <option value="reviewed">{zh ? '已审' : 'Reviewed'}</option>
            </select>
            {' '}
            <select value={signal} onChange={(e) => setSignal(e.target.value)}>
              <option value="">{zh ? '全部信号' : 'All signals'}</option>
              {Object.entries(SIGNALS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </p>
          <div className="admin-users-table-wrap">
            <table className="admin-users-table">
              <thead>
                <tr>
                  <th>{zh ? '信号' : 'Signal'}</th>
                  <th>{zh ? '主题' : 'Topic'}</th>
                  <th>{zh ? '问题摘要' : 'Question'}</th>
                  <th>{zh ? '回答摘要' : 'Answer'}</th>
                  <th>{zh ? '来源 / 计数' : 'Sources / counts'}</th>
                  <th>{zh ? '结论' : 'Decision'}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => {
                  const draft = drafts[row.id] || { decision: row.decision || '', note: row.review_note || '' }
                  return (
                    <tr key={row.id}>
                      <td>{SIGNALS[row.signal] || row.signal}<br />{row.reason || ''}</td>
                      <td>{row.topic}<br />{row.issue_type}</td>
                      <td>{row.question_excerpt}</td>
                      <td>{row.answer_excerpt}</td>
                      <td>
                        {(Array.isArray(row.source_ids) ? row.source_ids : []).join('；')}
                        {row.audit_counts ? <div>{JSON.stringify(row.audit_counts)}</div> : null}
                      </td>
                      <td>
                        <select
                          value={draft.decision}
                          onChange={(e) => setDrafts((prev) => ({ ...prev, [row.id]: { ...draft, decision: e.target.value } }))}
                        >
                          <option value="">{zh ? '选择' : 'Choose'}</option>
                          {DECISIONS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                        </select>
                        <input
                          value={draft.note}
                          maxLength={500}
                          onChange={(e) => setDrafts((prev) => ({ ...prev, [row.id]: { ...draft, note: e.target.value } }))}
                        />
                        <button type="button" className="admin-users-btn small" onClick={() => save(row.id)}>
                          {zh ? '只记录' : 'Record only'}
                        </button>
                        {row.decision === 'add_literature' && !row.transferred_candidate_id ? (
                          <div>
                            <input
                              placeholder="PMID"
                              value={(transfers[row.id] || {}).pmid || ''}
                              onChange={(e) => setTransfers((prev) => ({ ...prev, [row.id]: { ...(prev[row.id] || {}), pmid: e.target.value } }))}
                            />
                            <input
                              placeholder="DOI"
                              value={(transfers[row.id] || {}).doi || ''}
                              onChange={(e) => setTransfers((prev) => ({ ...prev, [row.id]: { ...(prev[row.id] || {}), doi: e.target.value } }))}
                            />
                            <input
                              placeholder={zh ? '标题' : 'Title'}
                              value={(transfers[row.id] || {}).title || ''}
                              onChange={(e) => setTransfers((prev) => ({ ...prev, [row.id]: { ...(prev[row.id] || {}), title: e.target.value } }))}
                            />
                            <select
                              value={(transfers[row.id] || {}).topic_slug || ''}
                              onChange={(e) => setTransfers((prev) => ({ ...prev, [row.id]: { ...(prev[row.id] || {}), topic_slug: e.target.value } }))}
                            >
                              <option value="">{zh ? '主题' : 'Topic'}</option>
                              {TOPIC_SLUGS.map((slug) => <option key={slug} value={slug}>{slug}</option>)}
                            </select>
                            <button type="button" className="admin-users-btn small secondary" onClick={() => transfer(row)}>
                              {zh ? '转入知识候选' : 'Move to candidates'}
                            </button>
                          </div>
                        ) : null}
                        {row.transferred_candidate_id ? <div>{zh ? '已转入候选' : 'Transferred'}</div> : null}
                      </td>
                    </tr>
                  )
                })}
                {!loading && !items.length ? (
                  <tr><td colSpan={6}>{zh ? '没有线索。' : 'No clues.'}</td></tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

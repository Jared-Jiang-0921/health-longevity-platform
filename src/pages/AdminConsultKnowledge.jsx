import { Fragment, useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLocale } from '../context/LocaleContext'
import {
  approveConsultKnowledgeCandidate,
  createConsultKnowledgeCandidate,
  fetchConsultKnowledgeCandidates,
  rejectConsultKnowledgeCandidate,
} from '../lib/consultApi'
import {
  KNOWLEDGE_APPROVAL_EFFECT,
  presentKnowledgeCandidate,
} from '../lib/consultKnowledgeCandidates'
import './AdminUsers.css'

const LIMIT = 30
const EMPTY_FORM = {
  title: '',
  kind: 'paper',
  pmid: '',
  doi: '',
  url: '',
  note: '',
}

function approvalIsRecordOnly() {
  return KNOWLEDGE_APPROVAL_EFFECT.recordsReview === true
    && KNOWLEDGE_APPROVAL_EFFECT.writesRetrievalStore === false
    && KNOWLEDGE_APPROVAL_EFFECT.trainsModel === false
    && KNOWLEDGE_APPROVAL_EFFECT.ingestsChats === false
    && KNOWLEDGE_APPROVAL_EFFECT.ingestsFeedback === false
    && KNOWLEDGE_APPROVAL_EFFECT.ingestsHealthArchives === false
}

function fmtTime(value) {
  if (!value) return '—'
  try {
    return new Date(value).toLocaleString('zh-CN')
  } catch {
    return String(value)
  }
}

function CitationLine({ row }) {
  const href = /^https?:\/\//i.test(row.url) ? row.url : ''
  if (!row.pmid && !row.doi && !href) return '—'
  return (
    <div className="cell-mono">
      {row.pmid ? <div>PMID {row.pmid}</div> : null}
      {row.doi ? <div>DOI {row.doi}</div> : null}
      {href ? <div><a href={href} target="_blank" rel="noreferrer">{href}</a></div> : null}
    </div>
  )
}

export default function AdminConsultKnowledge() {
  const { lang } = useLocale()
  const t = {
    zh: {
      title: '咨询知识候选',
      warn: '通过或拒绝只记下这次人工审核。通过不会写入咨询检索库，不会训练模型，也不会收录对话、点踩或健康档案。已通过的条目给出一段可复制的证据片段，供日后单独加到公开证据页或 CHECKED_PRIMARIES。安全拦截仍在「咨询审核」，不是这一页。',
      blocked: '这个页面只记录人工审核，不能在会写入咨询检索库时继续操作。',
      token: '整站管理 Token（可选）',
      tokenPh: '未配置时可留空，仅用管理员邮箱登录',
      add: '提交候选',
      addHint: '只填写可公开引用的论文，或一段已经采纳、可以公开的写法。不要粘贴会员档案、对话、点踩或完整回答。',
      titleField: '标题',
      titlePh: '论文标题，或写法的简短名称',
      kind: '类型',
      paper: '可引用论文',
      case: '已采纳写法',
      pmid: 'PMID',
      doi: 'DOI',
      url: '网址',
      note: '备注',
      notePh: '只写可公开的出处说明',
      submit: '提交候选',
      status: '状态',
      all: '全部',
      pending: '待审',
      approved: '已通过',
      rejected: '已拒绝',
      refresh: '刷新',
      total: '共',
      rows: '条',
      created: '时间',
      identifiers: '出处',
      action: '操作',
      empty: '暂无候选。',
      loadFail: '加载失败',
      createFail: '提交失败',
      reviewFail: '审核失败',
      createdOk: '已提交。状态是待审，检索库没有变化。',
      approvedOk: '已记下通过。检索库没有变化，模型也没有训练。下面的证据片段可以复制，供另一次改动使用。',
      rejectedOk: '已记下拒绝。检索库没有变化。',
      approve: '通过',
      reject: '拒绝',
      reviewNote: '审核备注（可选）',
      snippetLead: '证据片段只供复制。把它加进公开证据页或 CHECKED_PRIMARIES 需要另一次改动。这一步没有发布到咨询检索。',
      snippetMissing: '已通过，但接口没有返回可复制的短证据片段。通过记录仍然不会发布到检索库。',
      copy: '复制证据片段',
      copied: '已复制',
      copyFail: '没有写入剪贴板。请在证据片段文本框里手动复制。',
      reviewed: '审核',
    },
    en: {
      title: 'Consult knowledge candidates',
      warn: 'Approve and reject only record this human review. Approval does not write the consult retrieval store, train a model, or ingest chats, downvotes, or health archives. Approved rows show a snippet to copy into a public evidence page or CHECKED_PRIMARIES in a separate change. Safety intercepts stay on Consult Review.',
      blocked: 'This page only records a human review and cannot continue if approval would write the retrieval store.',
      token: 'Site admin token (optional)',
      tokenPh: 'Leave empty if logged in as admin',
      add: 'Propose a candidate',
      addHint: 'Add a citable paper or an accepted public writeup. Do not paste archives, chats, downvotes, or full answers.',
      titleField: 'Title',
      titlePh: 'Paper title, or a short name for the writeup',
      kind: 'Kind',
      paper: 'Citable paper',
      case: 'Accepted writeup',
      pmid: 'PMID',
      doi: 'DOI',
      url: 'URL',
      note: 'Note',
      notePh: 'Public citation note only',
      submit: 'Submit candidate',
      status: 'Status',
      all: 'All',
      pending: 'Pending',
      approved: 'Approved',
      rejected: 'Rejected',
      refresh: 'Refresh',
      total: 'Total',
      rows: '',
      created: 'Time',
      identifiers: 'Citation',
      action: 'Actions',
      empty: 'No candidates.',
      loadFail: 'Failed to load',
      createFail: 'Could not submit',
      reviewFail: 'Could not save the review',
      createdOk: 'Submitted as pending. The retrieval store is unchanged.',
      approvedOk: 'Approval recorded. The retrieval store and model are unchanged. Copy the snippet for a separate change.',
      rejectedOk: 'Rejection recorded. The retrieval store is unchanged.',
      approve: 'Approve',
      reject: 'Reject',
      reviewNote: 'Review note (optional)',
      snippetLead: 'Copy this snippet for a later edit to a public evidence page or CHECKED_PRIMARIES. It is not in the consult retrieval store.',
      snippetMissing: 'Approved, but the API did not return a short snippet. The review was still not published.',
      copy: 'Copy snippet',
      copied: 'Copied',
      copyFail: 'Clipboard write failed. Select the snippet and copy it manually.',
      reviewed: 'Reviewed',
    },
  }[lang || 'zh']

  const { user, loading: authLoading, getToken } = useAuth()
  const [siteAdminToken, setSiteAdminToken] = useState(() =>
    typeof localStorage !== 'undefined' ? localStorage.getItem('site_admin_token') || '' : '',
  )
  const [form, setForm] = useState(EMPTY_FORM)
  const [status, setStatus] = useState('pending')
  const [offset, setOffset] = useState(0)
  const [list, setList] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)
  const [savingId, setSavingId] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reviewNotes, setReviewNotes] = useState({})
  const [copiedId, setCopiedId] = useState('')

  const token = getToken()
  const headers = useMemo(() => {
    const next = { Authorization: `Bearer ${token}` }
    const extra = siteAdminToken.trim()
    if (extra) next['x-site-admin-token'] = extra
    return next
  }, [siteAdminToken, token])

  const persistToken = (value) => {
    setSiteAdminToken(value)
    try {
      if (value.trim()) localStorage.setItem('site_admin_token', value.trim())
      else localStorage.removeItem('site_admin_token')
    } catch {
      /* ignore */
    }
  }

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchConsultKnowledgeCandidates(headers, { status, limit: LIMIT, offset })
      const items = Array.isArray(data?.items) ? data.items.map(presentKnowledgeCandidate) : []
      const reported = Number(data?.total)
      setList(items)
      setTotal(Number.isFinite(reported) && reported >= 0 ? Math.floor(reported) : items.length)
    } catch (err) {
      setError(err.message || t.loadFail)
      setList([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [headers, offset, status, t.loadFail])

  useEffect(() => {
    if (!authLoading && user?.site_admin) load()
  }, [authLoading, load, user])

  async function onCreate(event) {
    event.preventDefault()
    if (creating || !user?.site_admin) return
    setCreating(true)
    setError('')
    setNotice('')
    setCopiedId('')
    try {
      await createConsultKnowledgeCandidate(headers, form)
      setForm(EMPTY_FORM)
      setNotice(t.createdOk)
      if (status !== 'pending' || offset !== 0) {
        setStatus('pending')
        setOffset(0)
      } else {
        await load()
      }
    } catch (err) {
      setError(err.message || t.createFail)
    } finally {
      setCreating(false)
    }
  }

  async function decide(id, action) {
    if (!id || savingId || !user?.site_admin) return
    setSavingId(id)
    setError('')
    setNotice('')
    setCopiedId('')
    try {
      const note = reviewNotes[id] || ''
      if (action === 'approve') await approveConsultKnowledgeCandidate(headers, id, note)
      else await rejectConsultKnowledgeCandidate(headers, id, note)
      setReviewNotes((prev) => ({ ...prev, [id]: '' }))
      setNotice(action === 'approve' ? t.approvedOk : t.rejectedOk)
      await load()
    } catch (err) {
      setError(err.message || t.reviewFail)
    } finally {
      setSavingId('')
    }
  }

  async function copySnippet(row) {
    const text = row.evidence_snippet
    if (!text) return
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.left = '-9999px'
        document.body.appendChild(area)
        area.select()
        const ok = document.execCommand('copy')
        area.remove()
        if (!ok) throw new Error('clipboard')
      }
      setCopiedId(row.id)
      setError('')
    } catch {
      const area = document.querySelector(`[data-snippet-id="${row.id}"]`)
      if (area && typeof area.select === 'function') {
        area.focus()
        area.select()
      }
      setError(t.copyFail)
    }
  }

  if (!user?.site_admin) return <Navigate to="/" replace />

  if (!approvalIsRecordOnly()) {
    return (
      <div className="page-content admin-users-page">
        <h1>{t.title}</h1>
        <p className="admin-knowledge-warn" role="alert">{t.blocked}</p>
      </div>
    )
  }

  return (
    <div className="page-content admin-users-page">
      <h1>{t.title}</h1>
      <p className="admin-knowledge-warn" role="note">{t.warn}</p>
      <p>
        <label>
          {t.token}
          <input
            type="password"
            value={siteAdminToken}
            placeholder={t.tokenPh}
            onChange={(e) => persistToken(e.target.value)}
            autoComplete="off"
            style={{ marginLeft: '0.5rem', minWidth: '16rem' }}
          />
        </label>
      </p>
      <form className="admin-knowledge-form" autoComplete="off" onSubmit={onCreate}>
        <h2>{t.add}</h2>
        <p className="admin-knowledge-hint">{t.addHint}</p>
        <div className="admin-users-edit-grid">
          <label className="span-2">
            <span>{t.titleField}</span>
            <input
              value={form.title}
              maxLength={300}
              required
              placeholder={t.titlePh}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </label>
          <label>
            <span>{t.kind}</span>
            <select
              value={form.kind}
              onChange={(e) => setForm({ ...form, kind: e.target.value })}
            >
              <option value="paper">{t.paper}</option>
              <option value="case">{t.case}</option>
            </select>
          </label>
          <label>
            <span>{t.pmid}</span>
            <input
              value={form.pmid}
              inputMode="numeric"
              maxLength={32}
              placeholder="30415629"
              onChange={(e) => setForm({ ...form, pmid: e.target.value })}
            />
          </label>
          <label>
            <span>{t.doi}</span>
            <input
              value={form.doi}
              maxLength={200}
              placeholder="10.1056/NEJMoa1809944"
              onChange={(e) => setForm({ ...form, doi: e.target.value })}
            />
          </label>
          <label>
            <span>{t.url}</span>
            <input
              value={form.url}
              type="url"
              maxLength={500}
              placeholder="https://pubmed.ncbi.nlm.nih.gov/30415629/"
              onChange={(e) => setForm({ ...form, url: e.target.value })}
            />
          </label>
          <label className="span-2">
            <span>{t.note}</span>
            <textarea
              value={form.note}
              maxLength={1000}
              placeholder={t.notePh}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </label>
        </div>
        <button type="submit" className="admin-users-btn" disabled={creating || !form.title.trim()}>
          {t.submit}
        </button>
      </form>
      <p>
        <label>
          {t.status}
          {' '}
          <select
            value={status}
            onChange={(e) => {
              setOffset(0)
              setStatus(e.target.value)
            }}
          >
            <option value="pending">{t.pending}</option>
            <option value="approved">{t.approved}</option>
            <option value="rejected">{t.rejected}</option>
            <option value="">{t.all}</option>
          </select>
        </label>
        {' '}
        <button type="button" className="admin-users-btn secondary" onClick={load} disabled={loading}>
          {t.refresh}
        </button>
        <span> {t.total} {total} {t.rows}</span>
      </p>
      {notice ? <p role="status">{notice}</p> : null}
      {error ? <p className="chat-error" role="alert">{error}</p> : null}
      <div className="admin-users-table-wrap">
        <table className="admin-users-table">
          <thead>
            <tr>
              <th>{t.created}</th>
              <th>{t.status}</th>
              <th>{t.kind}</th>
              <th>{t.titleField}</th>
              <th>{t.identifiers}</th>
              <th>{t.note}</th>
              <th>{t.action}</th>
            </tr>
          </thead>
          <tbody>
            {loading && !list.length ? (
              <tr><td colSpan={7}>…</td></tr>
            ) : list.length === 0 ? (
              <tr><td colSpan={7}>{t.empty}</td></tr>
            ) : list.map((row) => (
              <Fragment key={row.id || row.title}>
                <tr>
                  <td>
                    {fmtTime(row.created_at)}
                    {row.reviewed_at ? (
                      <div className="admin-knowledge-hint">
                        {t.reviewed} {fmtTime(row.reviewed_at)}
                        {row.reviewer_id ? ` · ${row.reviewer_id}` : ''}
                      </div>
                    ) : null}
                  </td>
                  <td>{t[row.status] || row.status || '—'}</td>
                  <td>{row.kind === 'paper' ? t.paper : row.kind === 'case' ? t.case : '—'}</td>
                  <td>{row.title || '—'}</td>
                  <td><CitationLine row={row} /></td>
                  <td className="admin-knowledge-note">{row.note || '—'}</td>
                  <td>
                    {row.status !== 'approved' ? (
                      <button
                        type="button"
                        className="admin-users-btn small"
                        disabled={!row.id || savingId === row.id}
                        onClick={() => decide(row.id, 'approve')}
                      >
                        {t.approve}
                      </button>
                    ) : null}
                    {row.status !== 'rejected' ? (
                      <button
                        type="button"
                        className="admin-users-btn small secondary"
                        disabled={!row.id || savingId === row.id}
                        onClick={() => decide(row.id, 'reject')}
                      >
                        {t.reject}
                      </button>
                    ) : null}
                    <input
                      className="admin-knowledge-review-note"
                      value={reviewNotes[row.id] || ''}
                      maxLength={1000}
                      placeholder={t.reviewNote}
                      aria-label={t.reviewNote}
                      onChange={(e) => setReviewNotes((prev) => ({ ...prev, [row.id]: e.target.value }))}
                    />
                  </td>
                </tr>
                {row.status === 'approved' ? (
                  <tr className="admin-hq-detail-row">
                    <td colSpan={7}>
                      <div className="admin-knowledge-snippet">
                        <p>{t.snippetLead}</p>
                        {row.evidence_snippet ? (
                          <>
                            <textarea
                              readOnly
                              data-snippet-id={row.id}
                              aria-label={t.copy}
                              value={row.evidence_snippet}
                            />
                            <button
                              type="button"
                              className="admin-users-btn small"
                              onClick={() => copySnippet(row)}
                            >
                              {copiedId === row.id ? t.copied : t.copy}
                            </button>
                          </>
                        ) : (
                          <p>{t.snippetMissing}</p>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <div className="admin-users-pager">
        <button
          type="button"
          className="admin-users-btn secondary"
          disabled={offset <= 0 || loading}
          onClick={() => setOffset(Math.max(0, offset - LIMIT))}
        >
          ‹
        </button>
        <button
          type="button"
          className="admin-users-btn secondary"
          disabled={offset + LIMIT >= total || loading}
          onClick={() => setOffset(offset + LIMIT)}
        >
          ›
        </button>
      </div>
    </div>
  )
}

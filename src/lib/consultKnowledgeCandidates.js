/**
 * 人工审核的咨询知识候选。
 * 只提交可引用论文或已采纳写法，不接收档案、对话、点踩或完整回答。
 * 通过只留下审核记录和一段可复制的证据片段，不写入咨询检索库，也不训练模型。
 */

export const KNOWLEDGE_CANDIDATE_KINDS = ['paper', 'case']
export const KNOWLEDGE_CANDIDATE_STATUSES = ['pending', 'approved', 'rejected']

export const KNOWLEDGE_APPROVAL_EFFECT = Object.freeze({
  recordsReview: true,
  writesRetrievalStore: false,
  trainsModel: false,
  ingestsChats: false,
  ingestsFeedback: false,
  ingestsHealthArchives: false,
})

const TITLE_MAX = 300
const PMID_MAX = 32
const DOI_MAX = 200
const URL_MAX = 500
const NOTE_MAX = 1000
const SNIPPET_MAX = 8000

function fail(message, code) {
  const err = new Error(message)
  err.code = code
  return err
}

function optionalText(value, max, label) {
  if (value == null || value === '') return ''
  if (typeof value !== 'string') {
    throw fail(`${label}只能是文字`, 'INVALID_TEXT')
  }
  const text = value.trim()
  if (text.length > max) {
    throw fail(`${label}请控制在 ${max} 字以内，不要粘贴对话、档案或完整回答`, 'TOO_LONG')
  }
  return text
}

export function buildKnowledgeCandidateBody(input) {
  const source = input && typeof input === 'object' ? input : {}
  const title = optionalText(source.title, TITLE_MAX, '标题')
  if (!title) throw fail('请填写标题', 'TITLE_REQUIRED')
  const kind = KNOWLEDGE_CANDIDATE_KINDS.includes(source.kind) ? source.kind : ''
  if (!kind) throw fail('类型只能是可引用论文或已采纳写法', 'KIND_INVALID')

  let pmid = optionalText(source.pmid, PMID_MAX, 'PMID')
  pmid = pmid.replace(/^PMID[:\s]*/i, '')
  if (pmid && !/^\d{1,12}$/.test(pmid)) throw fail('PMID 只能是数字', 'PMID_INVALID')

  const doi = optionalText(source.doi, DOI_MAX, 'DOI')
  const url = optionalText(source.url, URL_MAX, '网址')
  if (url && !/^https?:\/\//i.test(url)) {
    throw fail('网址需要以 http:// 或 https:// 开头', 'URL_INVALID')
  }
  const note = optionalText(source.note, NOTE_MAX, '备注')

  return { title, kind, pmid, doi, url, note }
}

const LITERATURE_SOURCES = ['weekly_monitor', 'manual', 'improvement_item']
const LITERATURE_MARKS = ['may_change', 'integrity']

function stringList(value, max = 8) {
  if (!Array.isArray(value)) return []
  return value
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, max)
}

export function knowledgeCandidateListQuery({
  status = '',
  limit = 30,
  offset = 0,
  topic = '',
  source = '',
  publicationType = '',
  mark = '',
} = {}) {
  const params = new URLSearchParams()
  const next = typeof status === 'string' ? status.trim() : ''
  if (KNOWLEDGE_CANDIDATE_STATUSES.includes(next)) params.set('status', next)
  const lim = Number(limit)
  const off = Number(offset)
  const safeLimit = Number.isFinite(lim) ? Math.min(100, Math.max(1, Math.floor(lim))) : 30
  const safeOffset = Number.isFinite(off) ? Math.min(100000, Math.max(0, Math.floor(off))) : 0
  params.set('limit', String(safeLimit))
  params.set('offset', String(safeOffset))
  if (typeof topic === 'string' && topic.trim()) params.set('topic', topic.trim().slice(0, 80))
  if (LITERATURE_SOURCES.includes(source)) params.set('source', source)
  if (typeof publicationType === 'string' && publicationType.trim()) {
    params.set('publicationType', publicationType.trim().slice(0, 80))
  }
  if (LITERATURE_MARKS.includes(mark)) params.set('mark', mark)
  return params
}

export function buildKnowledgeReviewBody(note) {
  if (typeof note !== 'string') return {}
  const text = note.trim()
  if (!text) return {}
  if (text.length > NOTE_MAX) {
    throw fail('审核备注请控制在 1000 字以内，不要粘贴对话、档案或完整回答', 'TOO_LONG')
  }
  return { note: text }
}

function shortId(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(Math.trunc(value))
  if (typeof value !== 'string') return ''
  const text = value.trim()
  return text.length > 80 ? '' : text
}

function shortStamp(value) {
  if (typeof value !== 'string') return ''
  const text = value.trim()
  return text.length > 40 ? '' : text
}

function approvedSnippet(status, value) {
  if (status !== 'approved' || typeof value !== 'string') return ''
  const text = value.trim()
  if (!text || text.length > SNIPPET_MAX) return ''
  return text
}

export function presentKnowledgeCandidate(row) {
  const source = row && typeof row === 'object' ? row : {}
  const status = KNOWLEDGE_CANDIDATE_STATUSES.includes(source.status) ? source.status : ''
  const kind = KNOWLEDGE_CANDIDATE_KINDS.includes(source.kind) ? source.kind : ''
  return {
    id: shortId(source.id),
    title: typeof source.title === 'string' ? source.title.trim().slice(0, TITLE_MAX) : '',
    kind,
    pmid: typeof source.pmid === 'string' ? source.pmid.trim().slice(0, PMID_MAX) : '',
    doi: typeof source.doi === 'string' ? source.doi.trim().slice(0, DOI_MAX) : '',
    url: typeof source.url === 'string' ? source.url.trim().slice(0, URL_MAX) : '',
    note: typeof source.note === 'string' ? source.note.trim().slice(0, NOTE_MAX) : '',
    status,
    created_at: shortStamp(source.created_at),
    reviewed_at: shortStamp(source.reviewed_at),
    reviewer_id: shortId(source.reviewer_id),
    evidence_snippet: approvedSnippet(status, source.evidence_snippet),
    source_dbs: stringList(source.source_dbs),
    pub_date: typeof source.pub_date === 'string' ? source.pub_date.trim().slice(0, 40) : '',
    publication_types: stringList(source.publication_types),
    topic_slug: typeof source.topic_slug === 'string' ? source.topic_slug.trim().slice(0, 80) : '',
    discovered_at: shortStamp(source.discovered_at),
    discovered_by: LITERATURE_SOURCES.includes(source.discovered_by) ? source.discovered_by : '',
    abstract: typeof source.abstract === 'string' ? source.abstract.trim().slice(0, 4000) : '',
    may_change_conclusion: source.may_change_conclusion === true,
    integrity_flag: ['none', 'corrected', 'retracted', 'expression_of_concern'].includes(source.integrity_flag)
      ? source.integrity_flag
      : 'none',
    ingested: source.ingested === true,
    evidence_card_id: shortId(source.evidence_card_id),
    updates_registry_id: shortId(source.updates_registry_id),
  }
}

export function presentKnowledgeCandidateList(data) {
  const rawItems = Array.isArray(data?.items) ? data.items : []
  const items = rawItems.map(presentKnowledgeCandidate)
  const reported = Number(data?.total)
  return {
    total: Number.isFinite(reported) && reported >= 0 ? Math.floor(reported) : items.length,
    items,
  }
}

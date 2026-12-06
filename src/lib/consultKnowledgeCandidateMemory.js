/**
 * 本地模拟的知识候选队列，只给开发页和测试用。
 * 不发网络请求，不写入咨询检索库，证据片段只由标题和公开出处拼出。
 */
import {
  buildKnowledgeCandidateBody,
  buildKnowledgeReviewBody,
  knowledgeCandidateListQuery,
  presentKnowledgeCandidate,
  presentKnowledgeCandidateList,
} from './consultKnowledgeCandidates.js'

function localEvidenceSnippet(row) {
  const lines = [
    `kind: ${row.kind}`,
    `title: ${row.title}`,
  ]
  if (row.pmid) lines.push(`pmid: ${row.pmid}`)
  if (row.doi) lines.push(`doi: ${row.doi}`)
  if (row.url) lines.push(`url: ${row.url}`)
  lines.push('# 本地模拟。人工审核已记录。尚未写入咨询检索库、公开证据页或 CHECKED_PRIMARIES。')
  return lines.join('\n')
}

export function createMemoryKnowledgeCandidateClient(seed = []) {
  let items = (Array.isArray(seed) ? seed : []).map((row) => presentKnowledgeCandidate(row))
  let seq = items.length

  function replace(id, status, note) {
    const review = buildKnowledgeReviewBody(note)
    const current = items.find((row) => row.id === id)
    if (!current) {
      const err = new Error('找不到这条候选')
      err.code = 'NOT_FOUND'
      throw err
    }
    const next = presentKnowledgeCandidate({
      ...current,
      status,
      note: review.note || current.note,
      reviewed_at: new Date().toISOString(),
      reviewer_id: 'local-operator',
      evidence_snippet: status === 'approved' ? localEvidenceSnippet(current) : '',
    })
    items = items.map((row) => (row.id === id ? next : row))
    return { item: next }
  }

  return {
    async list(_headers, query = {}) {
      const qs = knowledgeCandidateListQuery(query)
      const status = qs.get('status') || ''
      const limit = Number(qs.get('limit'))
      const offset = Number(qs.get('offset'))
      const filtered = status ? items.filter((row) => row.status === status) : items.slice()
      return presentKnowledgeCandidateList({
        total: filtered.length,
        items: filtered.slice(offset, offset + limit),
      })
    },
    async create(_headers, input) {
      const body = buildKnowledgeCandidateBody(input)
      seq += 1
      const row = presentKnowledgeCandidate({
        id: `local-${seq}`,
        ...body,
        status: 'pending',
        created_at: new Date().toISOString(),
        reviewed_at: '',
        reviewer_id: '',
        evidence_snippet: '',
      })
      items = [row, ...items]
      return { item: row }
    },
    async approve(_headers, id, note) {
      return replace(id, 'approved', note)
    },
    async reject(_headers, id, note) {
      return replace(id, 'rejected', note)
    },
  }
}

/**
 * 专业咨询审计之后，只留下能计数的字段：三个审计计数、检索是否报错、反馈原因代码。
 * 不接收、不记录问题、回答、档案、问卷或上传内容。
 */

export const FEEDBACK_REASON_CODES = ['off_topic', 'no_source', 'too_long', 'unclear', 'other']

const EVAL_PREFIX = '[consult-eval]'

function countOf(value) {
  const n = Number(value)
  if (!Number.isFinite(n) || n < 0) return 0
  return Math.floor(n)
}

function retrievalFailed(value) {
  return String(value ?? '').trim().length > 0
}

export function consultAuditSnapshot({ audit, retrievalError } = {}) {
  return {
    kind: 'audit',
    candidateCount: countOf(audit?.candidateCount),
    referenceCount: countOf(audit?.referenceCount),
    droppedUnusedOrIrrelevant: countOf(audit?.droppedUnusedOrIrrelevant),
    retrievalError: retrievalFailed(retrievalError),
  }
}

export function consultFeedbackSnapshot(reason) {
  const code = reason == null ? '' : String(reason)
  if (code !== '' && !FEEDBACK_REASON_CODES.includes(code)) return null
  return { kind: 'feedback', reason: code }
}

function emit(snapshot, sink) {
  if (!snapshot) return null
  const write = sink || ((row) => {
    console.info(EVAL_PREFIX, JSON.stringify(row))
  })
  write(snapshot)
  return snapshot
}

export function recordConsultAudit(input, sink) {
  return emit(consultAuditSnapshot(input), sink)
}

export function recordConsultFeedback(reason, sink) {
  return emit(consultFeedbackSnapshot(reason), sink)
}

export function isCrisisConsultMessage(message) {
  if (!message || typeof message !== 'object') return false
  return message.crisis === true || message.replyKind === 'crisis' || message.reply_kind === 'crisis'
}

/**
 * 用当前接口已经返回的这一页做计数。不新增存储，也不把问题或回答抄进汇总。
 */
export function summarizeConsultFeedback(items, total) {
  const reasons = Object.fromEntries(FEEDBACK_REASON_CODES.map((code) => [code, 0]))
  reasons.none = 0
  let withSources = 0
  let withoutSources = 0
  const list = Array.isArray(items) ? items : []
  for (const row of list) {
    const code = row?.reason
    if (FEEDBACK_REASON_CODES.includes(code)) reasons[code] += 1
    else reasons.none += 1
    if (Array.isArray(row?.sources) && row.sources.length > 0) withSources += 1
    else withoutSources += 1
  }
  const pageCount = list.length
  const reported = Number(total)
  return {
    total: Number.isFinite(reported) && reported >= 0 ? Math.floor(reported) : pageCount,
    pageCount,
    reasons,
    withSources,
    withoutSources,
  }
}

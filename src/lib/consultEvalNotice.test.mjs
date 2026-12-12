import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  auditConsultAnswer,
  consultNoticeCopy,
  formatAuditedConsultText,
  professionalConsultNotices,
} from './consultCitationAudit.js'
import {
  consultAuditSnapshot,
  consultFeedbackSnapshot,
  isCrisisConsultMessage,
  recordConsultAudit,
  recordConsultFeedback,
  summarizeConsultFeedback,
} from './consultEvalRecord.js'

test('empty reference notice uses the same sentence as the audit copy', () => {
  const copy = consultNoticeCopy('zh')
  assert.equal(copy.sourcesEmpty, '本节未附参考文献。')
  const notices = professionalConsultNotices({
    references: [],
    lang: 'zh',
    body: '规律步行通常被当作一种日常活动方式。',
  })
  assert.equal(notices.sourcesEmpty, '本节未附参考文献。')
  assert.equal(notices.sourcesError, '')
})

test('english empty and retrieval notices stay with the audit wording', () => {
  const copy = consultNoticeCopy('en')
  assert.equal(copy.sourcesEmpty, 'This section has no reference list.')
  assert.match(copy.sourcesError, /Literature retrieval did not finish/)
  assert.match(copy.sourcesError, /This section has no reference list/)
  const notices = professionalConsultNotices({
    references: [],
    retrievalError: 'timeout',
    lang: 'en',
    body: 'Walking is discussed here as an everyday activity.',
  })
  assert.equal(notices.sourcesEmpty, '')
  assert.equal(notices.sourcesError, copy.sourcesError)
})

test('the notice is not repeated when the audit already wrote it into the body', () => {
  const audited = auditConsultAnswer({
    question: '步行',
    body: '研究表明规律步行常被放在日常活动里讨论。',
    candidates: [],
  })
  assert.match(audited.body, /本节未附参考文献/)
  const notices = professionalConsultNotices({
    references: audited.references,
    lang: 'zh',
    body: audited.body,
  })
  assert.equal(notices.sourcesEmpty, '')
  assert.equal(notices.sourcesError, '')
  const text = formatAuditedConsultText(audited, 'zh')
  assert.equal(text.split('本节未附参考文献').length - 1, 1)
})

test('a bland answer with no references gets the notice without rewriting the body', () => {
  const body = '规律步行通常被当作一种日常活动方式。'
  const audited = auditConsultAnswer({ question: '每天步行有什么一般性好处？', body, candidates: [] })
  assert.equal(audited.body, body)
  assert.equal(audited.references.length, 0)
  const notices = professionalConsultNotices({
    references: audited.references,
    body: audited.body,
  })
  assert.equal(notices.sourcesEmpty, '本节未附参考文献。')
  assert.equal(audited.body, body)
})

test('retrieval error notice does not echo the error text', () => {
  const secret = 'member archive and questionnaire summary'
  const withRefs = professionalConsultNotices({
    references: [{ title: 'A methods paper' }],
    retrievalError: secret,
    body: '见后续条目。',
  })
  assert.equal(withRefs.sourcesError, '文献检索没有完成。')
  assert.equal(withRefs.sourcesEmpty, '')
  assert.equal(JSON.stringify(withRefs).includes(secret), false)

  const bare = professionalConsultNotices({
    references: [],
    retrievalError: `  ${secret}  `,
    body: '本节未附参考文献。',
  })
  assert.equal(bare.sourcesError, '文献检索没有完成。')
  assert.equal(bare.sourcesEmpty, '')
  assert.equal(JSON.stringify(bare).includes('archive'), false)

  const both = professionalConsultNotices({
    references: [],
    retrievalError: secret,
    body: '规律步行通常被当作一种日常活动方式。',
  })
  assert.equal(both.sourcesError, '文献检索没有完成。本节未附参考文献。')
  assert.equal(both.sourcesEmpty, '')
})

test('blank retrieval error does not count as a failure', () => {
  const notices = professionalConsultNotices({
    references: [{ title: 'Kept' }],
    retrievalError: '   ',
    body: '有参考文献。',
  })
  assert.equal(notices.sourcesEmpty, '')
  assert.equal(notices.sourcesError, '')
})

test('connector text uses the same notice gate', () => {
  const visible = formatAuditedConsultText({
    body: '规律步行通常被当作一种日常活动方式。',
    references: [],
    relatedReading: [],
  }, 'zh', { retrievalError: 'upstream detail that must stay out' })
  assert.match(visible, /文献检索没有完成。本节未附参考文献。/)
  assert.doesNotMatch(visible, /upstream detail/)
})

test('feedback summary counts reasons and totals without copying the text', () => {
  const summary = summarizeConsultFeedback([
    { reason: 'no_source', question: '血压多少', answer: '完整回答', sources: [] },
    { reason: 'off_topic', sources: ['PMID 1'] },
    { reason: 'too_long', sources: [] },
    { reason: 'unclear', sources: ['书'] },
    { reason: 'other', sources: [] },
    { reason: '', sources: [] },
    { reason: 'free text that must not leak', question: '档案摘要', sources: ['x'] },
  ], 40)
  assert.equal(summary.total, 40)
  assert.equal(summary.pageCount, 7)
  assert.equal(summary.reasons.no_source, 1)
  assert.equal(summary.reasons.off_topic, 1)
  assert.equal(summary.reasons.too_long, 1)
  assert.equal(summary.reasons.unclear, 1)
  assert.equal(summary.reasons.other, 1)
  assert.equal(summary.reasons.none, 2)
  assert.equal(summary.withSources, 3)
  assert.equal(summary.withoutSources, 4)
  const packed = JSON.stringify(summary)
  assert.equal(packed.includes('血压'), false)
  assert.equal(packed.includes('完整回答'), false)
  assert.equal(packed.includes('档案'), false)
  assert.equal(packed.includes('free text'), false)
})

test('feedback summary falls back to the page length when total is missing', () => {
  const summary = summarizeConsultFeedback([{ reason: 'no_source' }], undefined)
  assert.equal(summary.total, 1)
  assert.equal(summary.pageCount, 1)
  assert.equal(summary.withoutSources, 1)
})

test('audit snapshot keeps only the three counts and a boolean', () => {
  const recorded = []
  const snap = recordConsultAudit({
    audit: {
      candidateCount: 4.8,
      referenceCount: 1,
      droppedUnusedOrIrrelevant: 2,
      body: 'full answer',
    },
    retrievalError: 'rag failed on a private query',
    question: 'health archive',
    answer: 'full answer',
  }, (row) => recorded.push(row))
  assert.deepEqual(snap, {
    kind: 'audit',
    candidateCount: 4,
    referenceCount: 1,
    droppedUnusedOrIrrelevant: 2,
    retrievalError: true,
  })
  assert.equal(recorded.length, 1)
  const packed = JSON.stringify(recorded)
  assert.equal(packed.includes('health'), false)
  assert.equal(packed.includes('rag failed'), false)
  assert.equal(packed.includes('full answer'), false)
})

test('missing audit counts record as zero and a blank error is false', () => {
  assert.deepEqual(consultAuditSnapshot({ audit: {}, retrievalError: '' }), {
    kind: 'audit',
    candidateCount: 0,
    referenceCount: 0,
    droppedUnusedOrIrrelevant: 0,
    retrievalError: false,
  })
  assert.equal(consultAuditSnapshot({ retrievalError: '  x  ' }).retrievalError, true)
})

test('feedback snapshot keeps reason codes and drops free text', () => {
  const recorded = []
  assert.deepEqual(recordConsultFeedback('no_source', (row) => recorded.push(row)), {
    kind: 'feedback',
    reason: 'no_source',
  })
  assert.deepEqual(recordConsultFeedback('', (row) => recorded.push(row)), {
    kind: 'feedback',
    reason: '',
  })
  assert.equal(recordConsultFeedback('my blood pressure is 180', (row) => recorded.push(row)), null)
  assert.equal(JSON.stringify(recorded).includes('blood'), false)
  assert.equal(consultFeedbackSnapshot('off_topic').reason, 'off_topic')
})

test('default audit record writes the prefix and the snapshot only', () => {
  const lines = []
  const original = console.info
  console.info = (...args) => lines.push(args)
  try {
    recordConsultAudit({
      audit: { candidateCount: 1, referenceCount: 0, droppedUnusedOrIrrelevant: 1 },
      retrievalError: '',
      question: 'should not be logged',
    })
  } finally {
    console.info = original
  }
  assert.equal(lines.length, 1)
  assert.equal(lines[0][0], '[consult-eval]')
  assert.deepEqual(JSON.parse(lines[0][1]), {
    kind: 'audit',
    candidateCount: 1,
    referenceCount: 0,
    droppedUnusedOrIrrelevant: 1,
    retrievalError: false,
  })
})

test('crisis replies are not treated as citation-audit answers', () => {
  assert.equal(isCrisisConsultMessage({ crisis: true, content: '请联系当地心理援助热线' }), true)
  assert.equal(isCrisisConsultMessage({ replyKind: 'crisis' }), true)
  assert.equal(isCrisisConsultMessage({ reply_kind: 'crisis' }), true)
  assert.equal(isCrisisConsultMessage({ role: 'assistant', content: '普通回答' }), false)
  const audited = formatAuditedConsultText({ body: '普通回答', references: [] }, 'zh')
  assert.match(audited, /本节未附参考文献/)
})

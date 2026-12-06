import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createMemoryKnowledgeCandidateClient } from './consultKnowledgeCandidateMemory.js'
import {
  KNOWLEDGE_APPROVAL_EFFECT,
  buildKnowledgeCandidateBody,
  buildKnowledgeReviewBody,
  knowledgeCandidateListQuery,
  presentKnowledgeCandidate,
  presentKnowledgeCandidateList,
} from './consultKnowledgeCandidates.js'

const ARCHIVE = '会员档案血压180不应出现'
const TRANSCRIPT = '完整对话不应出现'
const ANSWER = '完整回答不应出现'
const FEEDBACK = '点踩内容不应出现'

test('approval only records a review', () => {
  assert.equal(KNOWLEDGE_APPROVAL_EFFECT.recordsReview, true)
  assert.equal(KNOWLEDGE_APPROVAL_EFFECT.writesRetrievalStore, false)
  assert.equal(KNOWLEDGE_APPROVAL_EFFECT.trainsModel, false)
  assert.equal(KNOWLEDGE_APPROVAL_EFFECT.ingestsChats, false)
  assert.equal(KNOWLEDGE_APPROVAL_EFFECT.ingestsFeedback, false)
  assert.equal(KNOWLEDGE_APPROVAL_EFFECT.ingestsHealthArchives, false)
})

test('create body keeps the citation fields and drops private text', () => {
  const body = buildKnowledgeCandidateBody({
    title: '  Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease  ',
    kind: 'paper',
    pmid: 'PMID: 30415629',
    doi: ' 10.1056/NEJMoa1809944 ',
    url: ' https://pubmed.ncbi.nlm.nih.gov/30415629/ ',
    note: '公开证据页已有这条主键。',
    health_archive: ARCHIVE,
    transcript: TRANSCRIPT,
    answer: ANSWER,
    feedback: FEEDBACK,
    question: '会员提问不应上传',
    messages: [{ role: 'user', content: TRANSCRIPT }],
  })
  assert.deepEqual(body, {
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    kind: 'paper',
    pmid: '30415629',
    doi: '10.1056/NEJMoa1809944',
    url: 'https://pubmed.ncbi.nlm.nih.gov/30415629/',
    note: '公开证据页已有这条主键。',
  })
  assert.deepEqual(Object.keys(body).sort(), ['doi', 'kind', 'note', 'pmid', 'title', 'url'])
  const packed = JSON.stringify(body)
  assert.equal(packed.includes('血压'), false)
  assert.equal(packed.includes('对话'), false)
  assert.equal(packed.includes('完整回答'), false)
  assert.equal(packed.includes('点踩'), false)
  assert.equal(packed.includes('会员提问'), false)
})

test('case writeups use the same narrow body', () => {
  const body = buildKnowledgeCandidateBody({
    title: '步行作为日常活动，不写成治疗承诺',
    kind: 'case',
    note: '只保留可公开的写法。',
  })
  assert.equal(body.kind, 'case')
  assert.equal(body.pmid, '')
  assert.equal(body.doi, '')
  assert.equal(body.url, '')
})

test('title and kind are required, and private text is not echoed in the error', () => {
  assert.throws(() => buildKnowledgeCandidateBody({
    kind: 'paper',
    health_archive: ARCHIVE,
  }), /请填写标题/)
  assert.throws(() => buildKnowledgeCandidateBody({
    title: '有标题',
    kind: 'archive',
    transcript: TRANSCRIPT,
  }), /类型只能是可引用论文或已采纳写法/)
  assert.throws(() => buildKnowledgeCandidateBody({
    title: '有标题',
    kind: 'paper',
    pmid: ARCHIVE,
  }), /PMID 只能是数字/)
  assert.throws(() => buildKnowledgeCandidateBody({
    title: '有标题',
    kind: 'paper',
    url: 'javascript:alert(1)',
  }), /网址需要以 http/)
  try {
    buildKnowledgeCandidateBody({ title: '   ', kind: 'paper', note: ARCHIVE })
    assert.fail('expected a title error')
  } catch (err) {
    assert.match(err.message, /请填写标题/)
    assert.equal(err.message.includes('血压'), false)
  }
})

test('oversized notes are refused instead of being uploaded', () => {
  assert.throws(() => buildKnowledgeCandidateBody({
    title: '有标题',
    kind: 'case',
    note: '档'.repeat(1001),
  }), /备注请控制在 1000 字以内/)
  assert.throws(() => buildKnowledgeReviewBody(`对话${'x'.repeat(1000)}`), /审核备注请控制在 1000 字以内/)
})

test('list query sends status only when it is a review state', () => {
  assert.equal(
    knowledgeCandidateListQuery({ status: 'approved', limit: 30, offset: 30 }).toString(),
    'status=approved&limit=30&offset=30',
  )
  assert.equal(knowledgeCandidateListQuery({ status: '', limit: 30, offset: 0 }).toString(), 'limit=30&offset=0')
  assert.equal(knowledgeCandidateListQuery({ status: 'archive', limit: 30, offset: 0 }).get('status'), null)
  assert.equal(knowledgeCandidateListQuery({ limit: 0, offset: -4 }).toString(), 'limit=1&offset=0')
})

test('review note is optional and cannot carry an object payload', () => {
  assert.deepEqual(buildKnowledgeReviewBody('  核对过公开出处  '), { note: '核对过公开出处' })
  assert.deepEqual(buildKnowledgeReviewBody(''), {})
  assert.deepEqual(buildKnowledgeReviewBody('   '), {})
  assert.deepEqual(buildKnowledgeReviewBody({ note: 'x', health_archive: ARCHIVE }), {})
  assert.deepEqual(buildKnowledgeReviewBody(undefined), {})
})

test('display rows keep citation fields and hide snippets until approved', () => {
  const pending = presentKnowledgeCandidate({
    id: 'c1',
    title: '一篇待审论文',
    kind: 'paper',
    pmid: '30415629',
    doi: '10.1056/NEJMoa1809944',
    url: 'https://pubmed.ncbi.nlm.nih.gov/30415629/',
    note: '待核对',
    status: 'pending',
    created_at: '2026-12-01T00:00:00.000Z',
    evidence_snippet: '还没通过，不应展示这段',
    health_archive: ARCHIVE,
    transcript: TRANSCRIPT,
    answer: ANSWER,
    feedback: FEEDBACK,
    profile: { bloodPressure: '180/110' },
  })
  assert.equal(pending.evidence_snippet, '')
  assert.equal(pending.status, 'pending')
  const packed = JSON.stringify(pending)
  assert.equal(packed.includes('血压'), false)
  assert.equal(packed.includes('对话'), false)
  assert.equal(packed.includes('完整回答'), false)
  assert.equal(packed.includes('点踩'), false)
  assert.equal(packed.includes('180/110'), false)
  assert.equal(packed.includes('还没通过'), false)
  assert.equal(Object.hasOwn(pending, 'health_archive'), false)

  const rejected = presentKnowledgeCandidate({
    id: 'c2',
    title: '已拒绝',
    kind: 'case',
    status: 'rejected',
    evidence_snippet: '拒绝后不应展示',
  })
  assert.equal(rejected.evidence_snippet, '')

  const snippet = 'pmid: 30415629\ntitle: VITAL vitamin D\n# 供后续单独提交'
  const approved = presentKnowledgeCandidate({
    id: 'c3',
    title: 'VITAL vitamin D',
    kind: 'paper',
    pmid: '30415629',
    status: 'approved',
    reviewed_at: '2026-12-02T00:00:00.000Z',
    reviewer_id: 'operator-1',
    evidence_snippet: `  ${snippet}  `,
    health_archive: ARCHIVE,
  })
  assert.equal(approved.evidence_snippet, snippet)
  assert.equal(approved.reviewer_id, 'operator-1')
  assert.equal(JSON.stringify(approved).includes('血压'), false)
})

test('a too-long snippet is not treated as copyable evidence', () => {
  const row = presentKnowledgeCandidate({
    id: 'long',
    title: '过长',
    kind: 'paper',
    status: 'approved',
    evidence_snippet: 'x'.repeat(8001),
  })
  assert.equal(row.evidence_snippet, '')
})

test('list presentation drops a top-level archive and falls back when total is missing', () => {
  const listed = presentKnowledgeCandidateList({
    health_archive: ARCHIVE,
    items: [
      { id: 'a', title: 'A', kind: 'paper', status: 'approved', evidence_snippet: 'pmid: 1' },
      { id: 'b', title: 'B', kind: 'case', status: 'pending', answer: ANSWER },
    ],
  })
  assert.equal(listed.total, 2)
  assert.equal(listed.items[0].evidence_snippet, 'pmid: 1')
  assert.equal(listed.items[1].evidence_snippet, '')
  assert.equal(JSON.stringify(listed).includes('血压'), false)
  assert.equal(JSON.stringify(listed).includes('完整回答'), false)
  assert.equal(presentKnowledgeCandidateList(null).total, 0)
})

test('memory client paginates, approves a snippet, and never stores private text', async () => {
  const many = Array.from({ length: 35 }, (_, index) => ({
    id: `seed-${index}`,
    title: `候选 ${index}`,
    kind: index % 2 === 0 ? 'paper' : 'case',
    status: 'pending',
    note: index === 0 ? ARCHIVE : '',
  }))
  const client = createMemoryKnowledgeCandidateClient(many)
  const first = await client.list({}, { status: 'pending', limit: 30, offset: 0 })
  assert.equal(first.total, 35)
  assert.equal(first.items.length, 30)
  const second = await client.list({}, { status: 'pending', limit: 30, offset: 30 })
  assert.equal(second.items.length, 5)

  const created = await client.create({}, {
    title: 'Manson 等，维生素 D 与癌症及心血管预防',
    kind: 'paper',
    pmid: '30415629',
    doi: '10.1056/NEJMoa1809944',
    url: 'https://pubmed.ncbi.nlm.nih.gov/30415629/',
    note: '只记公开出处',
    health_archive: ARCHIVE,
    transcript: TRANSCRIPT,
    answer: ANSWER,
    feedback: FEEDBACK,
  })
  assert.equal(created.item.status, 'pending')
  assert.equal(created.item.evidence_snippet, '')
  assert.equal(JSON.stringify(created).includes('血压'), false)

  const approved = await client.approve({}, created.item.id, '核对过 PMID')
  assert.equal(approved.item.status, 'approved')
  assert.match(approved.item.evidence_snippet, /30415629/)
  assert.match(approved.item.evidence_snippet, /尚未写入咨询检索库/)
  assert.equal(approved.item.evidence_snippet.includes('只记公开出处'), false)
  assert.equal(approved.item.note, '核对过 PMID')
  const visible = await client.list({}, { status: 'approved' })
  assert.equal(visible.items.some((row) => row.id === created.item.id), true)
  assert.equal(JSON.stringify(visible).includes(TRANSCRIPT), false)

  const rejected = await client.reject({}, created.item.id, '')
  assert.equal(rejected.item.status, 'rejected')
  assert.equal(rejected.item.evidence_snippet, '')
  assert.equal(rejected.item.note, '核对过 PMID')
  const pendingLeft = await client.list({}, { status: 'pending' })
  assert.equal(pendingLeft.items.some((row) => row.id === created.item.id), false)
})

test('the admin page, route, and client stay on the frozen candidate contract', () => {
  const api = readFileSync(new URL('./consultApi.js', import.meta.url), 'utf8')
  const page = readFileSync(new URL('../pages/AdminConsultKnowledge.jsx', import.meta.url), 'utf8')
  const app = readFileSync(new URL('../App.jsx', import.meta.url), 'utf8')
  const layout = readFileSync(new URL('../components/Layout.jsx', import.meta.url), 'utf8')
  const gate = readFileSync(new URL('../components/SiteAdminOnly.jsx', import.meta.url), 'utf8')
  const missing = readFileSync(new URL('../components/NotFoundPage.jsx', import.meta.url), 'utf8')
  const consult = readFileSync(new URL('../pages/Consult.jsx', import.meta.url), 'utf8')
  const account = readFileSync(new URL('../pages/Account.jsx', import.meta.url), 'utf8')

  assert.match(api, /\/api\/ai\/admin\/knowledge-candidates\?/)
  assert.match(api, /\/api\/ai\/admin\/knowledge-candidates'/)
  assert.match(api, /knowledge-candidates\/\$\{encodeURIComponent\(id\)\}\/\$\{action\}/)
  assert.match(page, /不会写入咨询检索库/)
  assert.match(page, /CHECKED_PRIMARIES/)
  assert.match(page, /evidence_snippet/)
  assert.equal(page.includes('health_archive'), false)
  assert.equal(page.includes('transcript'), false)
  assert.equal(page.includes('questionnaire'), false)
  assert.match(app, /path="\/ops\/consult-knowledge" element=\{<SiteAdminOnly><AdminConsultKnowledge/)
  assert.equal(app.includes('/dev/consult-knowledge'), false)
  assert.equal(app.includes('DevConsultKnowledge'), false)
  assert.match(app, /path="\/ops\/consult-reviews"/)
  const footerStart = layout.indexOf('const adminFooterItems')
  const footerEnd = layout.indexOf('const I18N')
  const footer = layout.slice(footerStart, footerEnd)
  const beforeFooter = layout.slice(0, footerStart)
  assert.match(footer, /path: '\/ops\/consult-knowledge'/)
  assert.equal(beforeFooter.includes('/ops/consult-knowledge'), false)
  assert.match(layout, /user\?\.site_admin \? \([\s\S]*adminFooterItems\.map/)
  assert.match(layout, /path: '\/ops\/consult-reviews'/)
  assert.match(layout, /path: '\/ops\/consult-feedback'/)
  assert.match(page, /user\?\.site_admin/)
  assert.equal(page.includes('import.meta.env.DEV'), false)
  assert.match(missing, /未找到该页面/)
  assert.match(missing, /Page not found\./)
  assert.match(gate, /<Navigate to="\/" replace \/>/)
  assert.match(gate, /!user\?\.site_admin/)
  assert.equal(gate.includes('NotFoundPage'), false)
  assert.equal(gate.includes('未找到该页面'), false)
  assert.equal(gate.includes('SITE_ADMIN'), false)
  assert.equal(gate.includes('仅限整站管理员'), false)
  assert.equal(gate.includes('请先登录后再访问该页面'), false)
  assert.match(page, /<Navigate to="\/" replace \/>/)
  assert.match(app, /import NotFoundPage from '\.\/components\/NotFoundPage'/)
  assert.equal(consult.includes('/ops/consult-knowledge'), false)
  assert.equal(consult.includes('咨询知识候选'), false)
  assert.equal(account.includes('/ops/consult-knowledge'), false)
  assert.equal(account.includes('咨询知识候选'), false)
  const primary = layout.slice(layout.indexOf('const primaryNavItems'), layout.indexOf('const adminFooterItems'))
  assert.equal(primary.includes('/ops/'), false)
})

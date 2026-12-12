import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CHECKED_PRIMARIES, mergeCheckedPrimaries } from './consultCitationAudit.js'
import {
  EVIDENCE_CARD_STATUSES,
  buildEvidenceCardPatch,
  buildImprovementTransferBody,
} from './consultLiterature.js'

test('transfer keeps the paper identity and drops the clue text', () => {
  const body = buildImprovementTransferBody({
    title: ' Later vitamin D trial ',
    pmid: 'PMID: 33284677',
    doi: '10.1001/jama.2020.12345',
    topic_slug: 'vitamin-d',
    question_excerpt: '用户原话不应上传',
    answer_excerpt: '回答原文不应上传',
  })
  assert.deepEqual(body, {
    title: 'Later vitamin D trial',
    pmid: '33284677',
    doi: '10.1001/jama.2020.12345',
    topic_slug: 'vitamin-d',
  })
  assert.equal(JSON.stringify(body).includes('用户原话'), false)
  assert.equal(JSON.stringify(body).includes('回答原文'), false)
})

test('an evidence card cannot be marked active', () => {
  assert.equal(EVIDENCE_CARD_STATUSES.includes('active'), false)
  assert.throws(() => buildEvidenceCardPatch({ status: 'active', population: '成人' }), /不能标成生效/)
  const patch = buildEvidenceCardPatch({ status: 'draft', main_result_quote: '原文结果' })
  assert.equal(patch.status, 'draft')
  assert.equal(patch.main_result_quote, '原文结果')
})

test('citation audit primaries stay untouched by the literature pages', () => {
  const audit = readFileSync(new URL('./consultCitationAudit.js', import.meta.url), 'utf8')
  const checked = audit.slice(audit.indexOf('export const CHECKED_PRIMARIES'), audit.indexOf('const ENTITIES'))
  assert.match(checked, /30415629/)
  assert.match(checked, /30415637/)
  assert.equal(checked.includes('33284677'), false)
})

test('an added paper is recognized only when the answer names it', () => {
  const merged = mergeCheckedPrimaries([{
    pmid: '33284677',
    doi: '10.1001/jama.2020.22114',
    title: 'Later vitamin D trial',
  }])
  assert.equal(CHECKED_PRIMARIES.length, 2)
  assert.equal(merged[0], CHECKED_PRIMARIES[0])
  assert.equal(merged[1], CHECKED_PRIMARIES[1])
  assert.equal(merged[2].when('维生素D有用吗', '这里没有编号'), false)
  assert.equal(merged[2].when('问题', '正文写了 PMID 33284677'), true)
})

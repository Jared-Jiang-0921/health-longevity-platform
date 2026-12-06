import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  auditConsultAnswer,
  formatAuditedConsultText,
  presentKnownUnknown,
  professionalAnswerView,
} from './consultCitationAudit.js'
import { followupsFromStoredMessage, restoreStoredFollowups } from './consultText.js'

test('stored followups are restored and preferred over the body block', () => {
  const row = {
    role: 'assistant',
    content: '正文仍在。\n\n:::followups\n中医 | 从体质再看一遍这个问题\n',
    followups: [{ key: 'western', text: '这项人体证据还有哪些限度' }],
  }
  const restored = restoreStoredFollowups(row)
  assert.equal(restored.followups.length, 1)
  assert.equal(restored.followups[0].key, 'western')
  assert.match(restored.followups[0].text, /限度/)
  assert.equal(restored.content.includes(':::followups'), false)
  assert.equal(restored.content.includes('从体质'), false)
  assert.match(restored.content, /正文仍在/)
})

test('followups are parsed from the body when the session payload omits them', () => {
  const content = [
    '正文仍在。',
    '',
    ':::followups',
    '长寿 | 表观遗传时钟下降是否等于有效',
    '西医 | 有没有更大的人体试验',
    ':::',
  ].join('\n')
  const row = { role: 'assistant', content }
  const chips = followupsFromStoredMessage(row)
  assert.deepEqual(chips.map((item) => item.key), ['western', 'longevity'])
  const restored = restoreStoredFollowups(row)
  assert.equal(restored.followups.length, 2)
  assert.equal(restored.content.includes(':::followups'), false)
  assert.match(restored.content, /正文仍在/)
})

test('a JSON followups string on the stored message is restored', () => {
  const chips = followupsFromStoredMessage({
    role: 'assistant',
    content: '只有正文。',
    followups: '[{"key":"tcm","text":"从体质再看一遍这个问题"}]',
  })
  assert.equal(chips.length, 1)
  assert.equal(chips[0].key, 'tcm')
  assert.match(chips[0].text, /体质/)
})

test('user turns and answers without chips do not invent followups', () => {
  assert.deepEqual(followupsFromStoredMessage({
    role: 'user',
    content: ':::followups\n西医 | 不该出现在用户气泡里\n',
    followups: [{ key: 'western', text: '也不该用用户消息上的字段' }],
  }), [])
  assert.equal(restoreStoredFollowups({
    role: 'user',
    content: '请看 :::followups\n西医 | 不该被删掉的用户原文',
  }).content.includes('不该被删掉'), true)
  assert.deepEqual(followupsFromStoredMessage({ role: 'assistant', content: '只有正文。' }), [])
  assert.deepEqual(followupsFromStoredMessage(null), [])
})

test('known and unknown are a view of the audit, and regulatory wording stays in the body', () => {
  const audited = auditConsultAnswer({
    question: '这个成分能不能用于抗衰老？',
    body: '目前没有看到该成分被批准用于抗衰老。\n\n资料显示小鼠有效剂量换算到人约 350 mg/日。',
    candidates: [],
  })
  const view = presentKnownUnknown(audited, 'zh')
  assert.equal(view.knownHeading, '已知')
  assert.equal(view.unknownHeading, '未知')
  assert.match(view.known, /批准用于抗衰老/)
  assert.match(view.known, /本节未附参考文献/)
  assert.doesNotMatch(view.known, /350/)
  assert.equal(view.unknown.length, 1)
  assert.match(view.unknown[0], /不写出具体用量/)
  assert.doesNotMatch(view.unknown[0], /350/)
  assert.equal(view.references.length, 0)
  assert.equal(Object.hasOwn(view, 'unapproved'), false)

  const text = formatAuditedConsultText(audited, 'zh')
  assert.match(text, /已知/)
  assert.match(text, /未知/)
  assert.doesNotMatch(text, /350/)
  assert.doesNotMatch(text, /未获批/)
  assert.equal(text.split('本节未附参考文献').length - 1, 1)
  assert.equal(text.includes('PMID'), false)
})

test('a kept citation stays known and the refusal does not invent a source', () => {
  const references = [{ title: '某原始研究', pmid: '36482258' }]
  const view = presentKnownUnknown({
    body: '目前没有看到该成分被批准用于抗衰老 [来源1]。\n\n未检索到这项单次人体观察的原始报告，此处不转述该结果。',
    references,
  }, 'zh')
  assert.equal(view.references, references)
  assert.match(view.known, /批准用于抗衰老/)
  assert.match(view.known, /\[来源1\]/)
  assert.equal(view.unknown.length, 1)
  assert.match(view.unknown[0], /未检索到这项单次人体观察/)
  assert.doesNotMatch(view.unknown.join('\n'), /36482258|PMID/)
})

test('a limit tail rides with the refusal, and the next sentence stays known', () => {
  const withTail = presentKnownUnknown({
    body: '未检索到这项单次人体观察的原始报告，此处不转述该结果。，不能直接外推到人。\n\n步行可以作为日常活动。',
  }, 'zh')
  assert.match(withTail.unknown[0], /不能直接外推/)
  assert.doesNotMatch(withTail.known, /不能直接外推/)
  assert.match(withTail.known, /步行可以作为日常活动/)

  const nextSentence = presentKnownUnknown({
    body: '未检索到这项单次人体观察的原始报告，此处不转述该结果。但是步行仍可作为日常活动。',
  }, 'zh')
  assert.doesNotMatch(nextSentence.unknown[0], /步行/)
  assert.match(nextSentence.known, /但是步行仍可作为日常活动/)
})

test('english refusals use the english headings and leave the remaining sentence', () => {
  const view = presentKnownUnknown({
    body: 'Walking remains a general activity. This sentence reported a study result, but no citable primary paper was retrieved, so the result is not restated.',
  }, 'en')
  assert.equal(view.knownHeading, 'Known')
  assert.equal(view.unknownHeading, 'Not restated')
  assert.match(view.known, /Walking remains a general activity/)
  assert.equal(view.unknown.length, 1)
  assert.match(view.unknown[0], /not restated/)
  assert.doesNotMatch(view.known, /not restated/)
})

test('answers the audit did not rewrite, and safety blocks, are not relabeled', () => {
  assert.equal(professionalAnswerView({
    content: '规律步行通常被当作一种日常活动方式。',
  }, { lang: 'zh' }), null)

  const blocked = '该问题已被安全策略拦截。未检索到这项单次人体观察的原始报告，此处不转述该结果。'
  assert.equal(professionalAnswerView({ content: blocked }, { blocked: true, lang: 'zh' }), null)

  const open = professionalAnswerView({ content: blocked }, { lang: 'zh' })
  assert.match(open.known, /安全策略拦截/)
  assert.match(open.unknown[0], /未检索到这项单次人体观察/)
  assert.equal(Object.hasOwn(open, 'unapproved'), false)
})

test('connector text keeps a plain answer unmarked and splits a rewritten one', () => {
  const plain = formatAuditedConsultText({
    body: '规律步行通常被当作一种日常活动方式。',
    references: [],
    relatedReading: [],
  }, 'zh')
  assert.doesNotMatch(plain, /未知/)
  assert.match(plain, /规律步行通常被当作一种日常活动方式/)

  const rewritten = formatAuditedConsultText({
    body: '目前没有看到该成分被批准用于抗衰老。\n\n有句子提到研究或文献里的发现，但没有可核对的出处，此处不转述这些发现。',
    references: [],
    relatedReading: [],
  }, 'zh', { retrievalError: 'upstream detail that must stay out' })
  assert.match(rewritten, /已知[\s\S]*批准用于抗衰老/)
  assert.match(rewritten, /未知[\s\S]*不转述这些发现/)
  assert.doesNotMatch(rewritten, /upstream detail/)
  assert.doesNotMatch(rewritten, /未获批/)
})

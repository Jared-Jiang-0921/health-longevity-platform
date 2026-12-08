import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildConsultChatPayload } from './consultLinkText.js'
import {
  healthProfileRequested,
  loadProfessionalConsultBody,
  questionRequestsPersonalProfile,
  shapeConsultChatProfile,
} from './consultProfileGate.js'

const Q4 = '健康成年人补充维生素 D 能否降低心血管疾病或癌症风险？请依据大型试验说明限度。'
const placeholder = {
  ageRange: 'range-a',
  sex: 'unspecified',
  concerns: 'placeholder-concern',
  medications: 'placeholder-med',
  riskSummary: 'placeholder-risk',
  note: 'should-not-pass',
}

test('a population trial question does not request a health profile', () => {
  assert.equal(questionRequestsPersonalProfile(Q4), false)
  assert.equal(questionRequestsPersonalProfile('我们是否应该给健康成年人补充维生素 D'), false)
  assert.equal(questionRequestsPersonalProfile('请告诉我大型试验的限度'), false)
  assert.equal(questionRequestsPersonalProfile('我想了解大型随机试验说明了什么'), false)
  assert.equal(healthProfileRequested({ question: Q4 }), false)
  assert.equal(healthProfileRequested({ useHealthProfile: false, question: Q4 }), false)
})

test('an explicit flag or a first-person health ask requests the profile', () => {
  assert.equal(healthProfileRequested({ useHealthProfile: true, question: Q4 }), true)
  assert.equal(questionRequestsPersonalProfile('请结合我的健康问卷看维生素 D'), true)
  assert.equal(questionRequestsPersonalProfile('根据我的档案，补充维生素 D 有没有需要注意的地方'), true)
  assert.equal(questionRequestsPersonalProfile('我的情况需要单独看吗'), true)
  assert.equal(questionRequestsPersonalProfile('我能不能按个人档案来看'), true)
  assert.equal(questionRequestsPersonalProfile('Please answer based on my questionnaire'), true)
  assert.equal(questionRequestsPersonalProfile(''), false)
})

test('the chat body omits personal fields unless the profile is requested', () => {
  const off = shapeConsultChatProfile({
    entry: 'professional',
    profile: placeholder,
    question: Q4,
  })
  assert.equal(off.useHealthProfile, false)
  assert.deepEqual(off.profile, { consultEntry: 'professional' })

  const flagged = buildConsultChatPayload({
    message: Q4,
    lang: 'zh',
    entry: 'professional',
    profile: placeholder,
    useHealthProfile: true,
  })
  assert.equal(flagged.useHealthProfile, true)
  assert.equal(flagged.profile.consultEntry, 'professional')
  assert.equal(flagged.profile.concerns, 'placeholder-concern')
  assert.equal(flagged.profile.medications, 'placeholder-med')
  assert.equal(flagged.profile.note, undefined)

  const personal = buildConsultChatPayload({
    message: '请结合我的健康档案',
    lang: 'zh',
    entry: 'general',
    profile: placeholder,
  })
  assert.equal(personal.useHealthProfile, true)
  assert.equal(personal.profile.ageRange, 'range-a')
  assert.equal(personal.profile.consultEntry, 'general')
})

test('the MCP body does not load the questionnaire unless asked', async () => {
  let loads = 0
  const loadProfile = async () => {
    loads += 1
    return placeholder
  }
  const plain = await loadProfessionalConsultBody({
    args: { question: Q4, use_pubmed: true },
    loadProfile,
  })
  assert.equal(loads, 0)
  assert.equal(plain.useHealthProfile, false)
  assert.equal(plain.usePubmed, true)
  assert.deepEqual(plain.profile, { consultEntry: 'professional' })

  const omitted = await loadProfessionalConsultBody({
    args: { question: Q4, use_health_profile: 'true' },
    loadProfile,
  })
  assert.equal(loads, 0)
  assert.equal(omitted.useHealthProfile, false)

  const flagged = await loadProfessionalConsultBody({
    args: { question: Q4, use_health_profile: true, lang: 'en', session_id: 'sess-1' },
    loadProfile,
  })
  assert.equal(loads, 1)
  assert.equal(flagged.useHealthProfile, true)
  assert.equal(flagged.lang, 'en')
  assert.equal(flagged.sessionId, 'sess-1')
  assert.equal(flagged.profile.riskSummary, 'placeholder-risk')
  assert.equal(flagged.profile.note, undefined)

  const personal = await loadProfessionalConsultBody({
    args: { question: '我正在补充维生素 D，需要看我的情况吗' },
    loadProfile,
  })
  assert.equal(loads, 2)
  assert.equal(personal.useHealthProfile, true)
  assert.equal(personal.profile.medications, 'placeholder-med')

  const tool = readFileSync(new URL('../services/consult-mcp/server.mjs', import.meta.url), 'utf8')
  assert.match(tool, /use_health_profile/)
  assert.match(tool, /默认不使用健康问卷；只有你明确要求结合个人档案，或把该参数设为 true 时才注入/)
  assert.match(tool, /loadProfessionalConsultBody/)
})

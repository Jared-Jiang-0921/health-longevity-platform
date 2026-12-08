/**
 * 专业咨询是否附上健康问卷。默认不附。
 * 只有调用方明确打开，或这一轮问题本身在问个人情况时才附。
 * 人群、试验证据这类通识问题保持关闭。
 */

const PERSONAL_FIELD_KEYS = [
  'ageRange',
  'sex',
  'region',
  'goals',
  'concerns',
  'medicalHistory',
  'medications',
  'allergies',
  'lifestyle',
  'sleep',
  'riskSummary',
  'agingSummary',
  'constitutionSummary',
]

const PERSONAL_ASK_RES = [
  /结合我的/,
  /根据我的/,
  /按照我的/,
  /按我的(?!们)/,
  /针对我(?!们)/,
  /我的(?:健康)?(?:问卷|档案|情况|病史|用药|药物|评估|体质|风险)/,
  /我自己的/,
  /个人(?:健康)?(?:问卷|档案)/,
  /(?<![们自])我(?:目前|现在|自己|本人)(?:有|患|正在|在吃|在服|服用|补充)/,
  /(?<![们自])我有[^。\n]{0,16}(?:病|症|病史|过敏)/,
  /(?<![们自])我(?:患|得了)/,
  /(?<![们自])我正在(?:吃|服|用|补充)/,
  /(?<![们自])我(?:是否|能不能|可不可以|该不该|要不要|适不适合|应该|适合)/,
  /我(?:父亲|母亲|爸|妈|家人|父母|孩子|老公|老婆|丈夫|妻子)/,
  /\bmy\s+(?:own\s+)?(?:health|profile|questionnaire|medications?|symptoms?|situation|history|record)\b/i,
  /\bpersonalize(?:d)?\s+(?:for|to)\s+me\b/i,
  /\bbased on my\b/i,
  /\bfor my (?:own )?(?:situation|case|health)\b/i,
]

export function questionRequestsPersonalProfile(question) {
  const text = String(question || '').trim()
  if (!text) return false
  return PERSONAL_ASK_RES.some((re) => re.test(text))
}

export function healthProfileRequested({ useHealthProfile = false, question = '' } = {}) {
  return useHealthProfile === true || questionRequestsPersonalProfile(question)
}

function pickPersonalFields(profile) {
  if (!profile || typeof profile !== 'object') return {}
  const out = {}
  for (const key of PERSONAL_FIELD_KEYS) {
    const text = String(profile[key] ?? '').trim().slice(0, 800)
    if (text) out[key] = text
  }
  return out
}

export function shapeConsultChatProfile({
  entry = 'general',
  profile = null,
  useHealthProfile = false,
  question = '',
} = {}) {
  const attach = healthProfileRequested({ useHealthProfile, question })
  const entryName = entry === 'professional' || entry === 'tcm' ? entry : 'general'
  const base = { consultEntry: entryName }
  if (!attach) return { profile: base, useHealthProfile: false }
  return {
    profile: { ...base, ...pickPersonalFields(profile) },
    useHealthProfile: true,
  }
}

export async function loadProfessionalConsultBody({ args = {}, loadProfile } = {}) {
  const question = String(args?.question || '').trim()
  const attach = healthProfileRequested({
    useHealthProfile: args?.use_health_profile === true,
    question,
  })
  let loaded = null
  if (attach && typeof loadProfile === 'function') loaded = await loadProfile()
  const shaped = shapeConsultChatProfile({
    entry: 'professional',
    profile: loaded,
    useHealthProfile: attach,
    question,
  })
  const lang = ['zh', 'en'].includes(args?.lang) ? args.lang : 'zh'
  const sessionId = String(args?.session_id || '').trim().slice(0, 80)
  return {
    message: question,
    lang,
    sessionId: sessionId || undefined,
    usePubmed: Boolean(args?.use_pubmed),
    useCochrane: Boolean(args?.use_cochrane),
    useEuropePmc: Boolean(args?.use_europe_pmc),
    profile: shaped.profile,
    useHealthProfile: shaped.useHealthProfile,
  }
}

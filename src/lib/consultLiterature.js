/**
 * 第二阶段文献跟进只在管理员页面使用。
 * 证据卡草稿不能标成生效，转入候选时不带线索原文。
 */

const TOPIC_SLUGS = ['nmn', 'dq', 'rapamycin', 'vitamin-d', 'epigenetic-clock']
export const EVIDENCE_CARD_STATUSES = ['draft', 'in_review', 'approved_not_active', 'rejected']

function fail(message) {
  const err = new Error(message)
  err.code = 'BAD_REQUEST'
  return err
}

function text(value, max) {
  if (value == null || value === '') return ''
  return String(value).trim().slice(0, max)
}

export function buildImprovementTransferBody(input) {
  const source = input && typeof input === 'object' ? input : {}
  const title = text(source.title, 300)
  const pmid = text(source.pmid, 32).replace(/^PMID[:\s]*/i, '')
  const doi = text(source.doi, 200)
  const topic = text(source.topic_slug || source.topicSlug, 80)
  if (!title) throw fail('请填写标题')
  if (pmid && !/^\d{1,12}$/.test(pmid)) throw fail('PMID 只能是数字')
  if (!pmid && !doi) throw fail('请填写 PMID 或 DOI')
  if (!TOPIC_SLUGS.includes(topic)) throw fail('请选择主题')
  return { title, pmid, doi, topic_slug: topic }
}

export function buildEvidenceCardPatch(input) {
  const source = input && typeof input === 'object' ? input : {}
  const status = text(source.status, 40)
  if (status === 'active' || (status && !EVIDENCE_CARD_STATUSES.includes(status))) {
    throw fail('草稿不能标成生效')
  }
  const enQuote = text(source.en_main_result_quote, 4000)
  const patch = {
    population: text(source.population, 2000),
    intervention: text(source.intervention, 2000),
    outcomes: text(source.outcomes, 2000),
    main_result_quote: text(source.main_result_quote, 4000),
    limitations: text(source.limitations, 2000),
    en_title: text(source.en_title, 500),
    en_population: text(source.en_population, 2000),
    en_intervention: text(source.en_intervention, 2000),
    en_outcomes: text(source.en_outcomes, 2000),
    en_main_result_quote: enQuote,
    en_limitations: text(source.en_limitations, 2000),
    en_confirmed: source.en_confirmed === true && Boolean(enQuote),
  }
  if (status) patch.status = status
  return patch
}

export { TOPIC_SLUGS }

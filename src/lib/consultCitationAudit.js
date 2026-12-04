/**
 * 专业咨询展示前的引用审计。
 *
 * 检索命中只作为候选。正文里的 [来源N] 是唯一能进入「参考文献」的路径，
 * 而且仍要过题干相关性和证据层级。审计不通过时改写正文，不把原回答原样送出去。
 * 不编造 PMID、DOI 或试验数据。已在本站证据页核对过的主键，只在正文点名且题干匹配时补上。
 */

const CITE_RE = /\[(?:来源|source|源|P)\s*(\d+)\]/gi
const CITE_TOKEN_RE = /\{\{cite:([^}]+)\}\}/g
const CLOCK_NAME_RE = /Horvath|Hannum|PhenoAge|GrimAge|DunedinPACE/
const MIRROR_RE = /(?:z-?library|z-?lib|1lib|libgen|annas-archive|zlib)\.[a-z0-9.-]+|(?:z-?library|z-?lib|1lib|libgen|annas-archive)/i

const LABELS = {
  zh: {
    primary: '原始研究',
    review: '系统综述',
    regulatory: '监管文件',
    textbook: '教科书/讲义',
    popular: '科普书',
  },
  en: {
    primary: 'Primary study',
    review: 'Systematic review',
    regulatory: 'Regulatory document',
    textbook: 'Textbook or lecture',
    popular: 'Popular book',
  },
}

const COPY = {
  zh: {
    secondary: '（转述自次级读物，未经核对原文）',
    singleDose: '未检索到这项单次人体观察的原始报告，此处不转述该结果。',
    dose: '有资料把动物剂量换算成人体用量，但没有可核对的原始报告或说明书，此处不写出具体用量。',
    percent: '有来源提到具体比例，但尚未按原始论文核对，此处不转述该数字。',
    itp: '小鼠寿命实验要核对原始论文后才能转述。本次检索没有对应的原始论文，故不点名具体试验，也不转述寿命结果。',
    whi: '另一项常与维生素 D 一起被提到的大型试验，本次没有检索到原始论文，故不点名，也不转述其结果。',
    everolimus: '有人讨论雷帕霉素类似物的人体中间终点，但本次检索没有对应的原始论文，故不转述这些结果。',
    unsourced: '该句涉及具体研究结果，但没有可核对的原始论文，此处不转述。',
    clocksBare: '不同时钟的分工要以方法学论文核对。本节未附参考文献，因此不逐一转述各类时钟的文献结论。',
    clocksWithOther: '没有对应方法学论文的时钟名称，此处不逐一转述。',
    refsHeading: '参考文献',
    relatedHeading: '相关阅读（这些条目未被正文引用，未必支撑其中的具体主张）',
  },
  en: {
    secondary: ' (secondary source; the primary report was not checked)',
    singleDose: 'The primary report for this single-dose human observation was not retrieved, so the result is not restated.',
    dose: 'A secondary source converted an animal dose into a human amount. No primary report or label was retrieved, so no amount is shown.',
    percent: 'A specific percentage was mentioned, but it was not checked against the primary paper, so it is not restated.',
    itp: 'Mouse lifespan results need the primary paper. It was not retrieved, so the trial is not named and its results are not restated.',
    whi: 'Another large trial often discussed with vitamin D was not retrieved as a primary paper, so it is not named and its results are not restated.',
    everolimus: 'Human intermediate-endpoint studies of a rapamycin analogue were mentioned, but the primary papers were not retrieved, so those results are not restated.',
    unsourced: 'This sentence reported a study result, but no citable primary paper was retrieved, so the result is not restated.',
    clocksBare: 'How individual clocks differ has to be checked in their methods papers. This section has no reference list, so those literature claims are not restated.',
    clocksWithOther: 'Clock names without a retrieved methods paper are not restated one by one.',
    refsHeading: 'References',
    relatedHeading: 'Further reading (not cited in the answer, and not evidence for a specific sentence)',
  },
}

/**
 * 只收录本站公开证据页已经写明 PMID 的主键。
 * 正文点名且题干对得上时才补进候选，不用书目顶替，也不为未核对的试验补编号。
 */
export const CHECKED_PRIMARIES = [
  {
    pmid: '30415629',
    doi: '10.1056/NEJMoa1809944',
    title: 'Manson 等，N Engl J Med，2019. Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    journal: 'N Engl J Med',
    pubdate: '2019',
    evidenceTypeKey: 'primary',
    aliases: [/VITAL/i],
    when(question, body) {
      const blob = `${question}\n${body}`
      return /VITAL/i.test(body)
        && /维生素\s*D|vitamin\s*d/i.test(blob)
        && !/鱼油|omega-?3|n-3/i.test(question)
    },
  },
  {
    pmid: '30415637',
    title: 'Manson 等，N Engl J Med，2019. Marine n-3 Fatty Acids and Prevention of Cardiovascular Disease and Cancer',
    journal: 'N Engl J Med',
    pubdate: '2019',
    evidenceTypeKey: 'primary',
    aliases: [/VITAL/i],
    when(question, body) {
      return /VITAL/i.test(body)
        && /鱼油|omega-?3|n-3|脂肪酸/i.test(question)
        && !/维生素\s*D|vitamin\s*d/i.test(question)
    },
  },
]

const ENTITIES = [
  { key: 'nmn', re: /NMN|nicotinamide mononucleotide|β-nicotinamide/i },
  { key: 'dq', re: /达沙替尼|dasatinib|槲皮素|檀皮素|quercetin|senolytic/i },
  { key: 'rapa', re: /雷帕霉素|rapamycin|sirolimus/i },
  { key: 'vitd', re: /维生素\s*D|vitamin\s*d/i },
  { key: 'clock', re: /表观遗传|epigenetic clock|methylation clock|Horvath|Hannum|PhenoAge|GrimAge|DunedinPACE/i },
  { key: 'omega', re: /omega-?3|鱼油|(?:^|[^a-z])(?:EPA|DHA)(?:[^a-z]|$)/i },
]

const GENERIC = new Set([
  '健康', '风险', '证据', '人体', '试验', '研究', '临床', '衰老', '寿命', '抗衰', '抗衰老',
  '干预', '补充', '降低', '疾病', '成人', '男性', '女性', '口服', '安全', '有效', '终点',
  '综述', '文献', '参考', '结果', '主要', '大型', '随机', '对照', '可以', '是否', '如果',
  'health', 'risk', 'study', 'trial', 'review', 'aging', 'human', 'clinical', 'safety', 'effect', 'effects',
])

function labelsFor(lang) {
  return LABELS[lang] === LABELS.en ? LABELS.en : LABELS.zh
}

function copyFor(lang) {
  return COPY[lang] === COPY.en ? COPY.en : COPY.zh
}

export function expandAliases(text) {
  return String(text || '')
    .replace(/檀皮素|檫皮素|槲皮素/g, '槲皮素 quercetin')
    .replace(/达沙替尼/g, '达沙替尼 dasatinib')
    .replace(/雷帕霉素/g, '雷帕霉素 rapamycin')
    .replace(/依维莫司/g, '依维莫司 everolimus')
    .replace(/维生素\s*D/gi, '维生素D vitamin d')
}

function questionEntityKeys(question) {
  const blob = expandAliases(question)
  return ENTITIES.filter((item) => item.re.test(blob)).map((item) => item.key)
}

function entityHit(text, key) {
  const item = ENTITIES.find((row) => row.key === key)
  return Boolean(item && item.re.test(expandAliases(text)))
}

export function cleanDisplayTitle(raw) {
  let s = String(raw || '')
  const page = s.match(/第\s*(\d+)\s*页/)
  s = s.replace(/[(（][^()（）]{0,160}(?:z-?library|z-?lib|1lib|libgen|annas-archive|zlib)[^()（）]{0,160}[)）]/gi, '')
  s = s.replace(/https?:\/\/\S*(?:z-?library|1lib|z-?lib|libgen|annas-archive)\S*/gi, '')
  s = s.replace(/[a-z0-9.-]*(?:z-?library|z-?lib|1lib|libgen|annas-archive)\.[a-z]{2,}/gi, '')
  s = s.replace(MIRROR_RE, '')
  s = s.replace(/\s+/g, ' ').replace(/\s+([》」])/g, '$1').trim()
  s = s.replace(/[(（]\s*[)）]/g, '').trim()
  if (!s || s.length < 2) return ''
  if (page && !/第\s*\d+\s*页/.test(s)) s = `${s} 第${page[1]}页`
  return s.slice(0, 240)
}

export function textHasMirrorWording(text) {
  return MIRROR_RE.test(String(text || ''))
}

function extractPmid(item) {
  const raw = String(item?.pmid || item?.PMID || '').trim()
  if (/^\d{1,8}$/.test(raw) && Number(raw) > 0) return raw
  const url = String(item?.url || '')
  const fromUrl = url.match(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/i)
    || url.match(/\/MED\/(\d+)/i)
    || url.match(/[?&]pmid=(\d+)/i)
  if (fromUrl && Number(fromUrl[1]) > 0) return fromUrl[1]
  return ''
}

function extractDoi(item) {
  const raw = String(item?.doi || item?.DOI || '').trim()
  if (/^10\.\d{4,9}\/\S+$/i.test(raw)) return raw.replace(/[.,;]+$/, '')
  const blob = `${item?.url || ''} ${item?.text || ''}`
  const found = blob.match(/10\.\d{4,9}\/[^\s)]+/i)
  return found ? found[0].replace(/[.,;]+$/, '') : ''
}

function evidenceTypeKeyOf(item, title) {
  if (item?.evidenceTypeKey) return item.evidenceTypeKey
  const blob = `${title} ${item?.url || ''} ${item?.journal || ''}`
  if (/fda\.gov|ema\.europa|nmpa\.gov|gov\.uk|监管|药品说明书|prescribing information/i.test(blob)) return 'regulatory'
  if (item?.kind === 'cochrane' || /cochrane|systematic review|meta-analysis|荟萃|系统综述|系统评价|\breview\b|综述|an update|approaches for|sources of|metabolites|analytical/i.test(blob)) {
    return 'review'
  }
  if (/randomized|randomised|placebo-controlled|clinical trial|cohort|随机|对照试验|安慰剂/i.test(blob)) return 'primary'
  if (item?.kind === 'pubmed' || item?.kind === 'europepmc' || extractPmid(item)) return 'review'
  if (/lifespan|outlive|超越百岁|长寿逆转|抗衰老的真相|唤醒食物|sinclair|辛克莱|attia|阿蒂亚|greger|格雷格|科普/i.test(blob)) {
    return 'popular'
  }
  return 'textbook'
}

function dedupeKey(title, pmid, doi) {
  if (pmid) return `pmid:${pmid}`
  if (doi) return `doi:${doi.toLowerCase()}`
  const t = String(title || '').toLowerCase().replace(/\s+/g, '').replace(/第\d+页/g, '')
  if (/lifespan|当人类不再衰老/.test(t)) return 'book:lifespan'
  if (/超越百岁|outlive/.test(t)) return 'book:outlive'
  if (/braunwald|预防心脏病/.test(t)) return 'book:preventive-cardiology'
  if (/抗衰老的真相/.test(t)) return 'book:antiaging-truth'
  if (/唤醒食物/.test(t)) return 'book:nmn-food'
  if (/刘德培|健康衰老healthyaging|healthyaging/.test(t)) return 'book:liu-depei'
  if (/长寿逆转/.test(t)) return 'book:greger'
  if (/医脉通/.test(t)) return 'book:medlive-vitd'
  return `title:${t.slice(0, 48)}`
}

function normalizeCandidate(item, index, lang, rejectPmids) {
  const title = cleanDisplayTitle(item?.title || item?.source || item?.book || '')
  const pmid = extractPmid(item)
  const doi = extractDoi(item)
  const evidenceTypeKey = evidenceTypeKeyOf(item, title)
  const rejected = Boolean(
    (pmid && rejectPmids.has(pmid))
    || (item?.pmid && !pmid)
    || (item?.doi && !doi && !pmid)
  )
  return {
    key: dedupeKey(title, pmid, doi),
    title,
    pmid,
    doi,
    url: String(item?.url || (pmid ? `https://pubmed.ncbi.nlm.nih.gov/${pmid}/` : '')).slice(0, 300),
    kind: item?.kind || '',
    journal: item?.journal || '',
    pubdate: item?.pubdate || item?.year || '',
    page: item?.page || '',
    evidenceTypeKey,
    evidenceType: labelsFor(lang)[evidenceTypeKey] || labelsFor(lang).textbook,
    rejected: rejected || !title,
    fromCatalog: Boolean(item?.fromCatalog),
    sourceIndex: index,
  }
}

export function candidatesFromMeta(meta) {
  if (!meta || typeof meta !== 'object') return []
  if (Array.isArray(meta)) return meta
  const list = []
  const push = (item, fallbackKind) => {
    if (!item || typeof item !== 'object') return
    list.push({ ...item, kind: item.kind || fallbackKind })
  }
  const sources = Array.isArray(meta.sources) ? meta.sources : (Array.isArray(meta.rag) ? meta.rag : [])
  for (const item of sources) push(item, 'kb')
  for (const item of Array.isArray(meta.pubmed) ? meta.pubmed : []) push(item, 'pubmed')
  for (const item of Array.isArray(meta.cochrane) ? meta.cochrane : []) push(item, 'cochrane')
  for (const item of Array.isArray(meta.europepmc) ? meta.europepmc : []) push(item, 'europepmc')
  return list
}

function stripModelBibliography(text) {
  const s = String(text || '')
  const match = s.match(/(?:^|\n)\s*(?:#{1,3}\s*|\*\*)?(?:参考文献|引用文献|参考资料|References|Sources)(?:\*\*)?\s*(?:\n|$)/i)
  if (!match || match.index == null) return s.trim()
  return s.slice(0, match.index).trim()
}

function isJournal(record) {
  return record.evidenceTypeKey === 'primary'
    || record.evidenceTypeKey === 'review'
    || record.evidenceTypeKey === 'regulatory'
}

function matchesQuestion(record, question) {
  const keys = questionEntityKeys(question)
  const blob = `${record.title} ${record.journal || ''}`
  if (!keys.length) return false
  return keys.some((key) => entityHit(blob, key))
}

function isLimitLine(line) {
  return /不能等同|不能直接|没有足够|并不支持|不支持|尚未|不能外推|不是临床终点|不能单独|没有看到/.test(line)
}

function needsPrimary(line) {
  if (isLimitLine(line) && !/VITAL|妇女健康倡议|\bWHI\b|\bITP\b|单次口服|单次人体|\d+(?:\.\d+)?\s*%|\d+(?:\.\d+)?\s*mg/i.test(line)) {
    return false
  }
  return /单次口服|单次人体|随机对照|随机、|双盲|安慰剂对照|HR\s*\d|风险比|万人|纳入\s*[\d,，]|老年小鼠|动物实验|动物研究|小鼠实验|小鼠里|延长[^。\n]{0,12}寿命|最大寿命|中位寿命|\d+(?:\.\d+)?\s*mg/i.test(line)
}

function supportsPrimaryClause(record, line) {
  const title = record.title || ''
  if (/VITAL/i.test(line)) {
    if (/维生素\s*D|vitamin\s*d/i.test(line) || record.pmid === '30415629') return record.pmid === '30415629'
    if (/鱼油|omega-?3|n-3/i.test(line) || record.pmid === '30415637') return record.pmid === '30415637'
    return record.pmid === '30415629' || record.pmid === '30415637'
  }
  if (/妇女健康倡议|Women's Health Initiative|\bWHI\b/i.test(line)) {
    return /women's health initiative|妇女健康倡议|\bWHI\b/i.test(title)
  }
  if (/\bITP\b|Interventions Testing Program|ITP\s*类/.test(line)) {
    return /interventions testing program|\bITP\b/i.test(title)
  }
  if (/依维莫司|everolimus/i.test(line)) return /依维莫司|everolimus/i.test(title)
  if (/小鼠|动物实验|动物研究/.test(line) && !/mouse|mice|murine|小鼠/i.test(title)) return false
  if (/单次口服|单次人体|健康男性单次/.test(line) && !/单次|single[- ]?dose|healthy men|健康男/i.test(title)) return false
  if (/中年|middle-aged/i.test(line) && !/中年|middle-aged/i.test(title)) return false
  if (record.evidenceTypeKey !== 'primary') return false
  const keys = questionEntityKeys(line)
  if (!keys.length) return true
  return keys.some((key) => entityHit(record.title, key))
}

function clockRecords(line, pool) {
  const wanted = [
    [/Horvath/i, /horvath/i],
    [/Hannum/i, /hannum/i],
    [/PhenoAge/i, /phenoage/i],
    [/GrimAge/i, /grimage/i],
    [/DunedinPACE/i, /dunedin/i],
  ]
  const found = []
  for (const [lineRe, titleRe] of wanted) {
    if (!lineRe.test(line)) continue
    const record = pool.find((item) => !item.rejected && item.title && titleRe.test(item.title))
    if (record && !found.includes(record)) found.push(record)
  }
  return found
}

function findPrimary(line, pool, question) {
  return pool.find((record) => (
    !record.rejected
    && isJournal(record)
    && matchesQuestion(record, question)
    && supportsPrimaryClause(record, line)
  )) || null
}

function hasTrialPrimary(pool, predicate) {
  return pool.some((record) => !record.rejected && predicate(record))
}

function rewriteSpecial(line, pool, copy, question) {
  if (/VITAL/i.test(line) && /\d+(?:\.\d+)?\s*%/.test(line)) return copy.percent
  if (/\d+(?:\.\d+)?\s*mg/i.test(line)) return copy.dose
  if (/单次口服|健康男性单次|单次人体/.test(line) && !findPrimary(line, pool, question)) return copy.singleDose
  if (/(?:\bITP\b|Interventions Testing Program|ITP\s*类)/.test(line) && !hasTrialPrimary(pool, (record) => /interventions testing program|\bITP\b/i.test(record.title))) {
    return copy.itp
  }
  if (/妇女健康倡议|Women's Health Initiative|\bWHI\b/i.test(line) && !hasTrialPrimary(pool, (record) => /women's health initiative|妇女健康倡议|\bWHI\b/i.test(record.title))) {
    return copy.whi
  }
  if (/依维莫司|everolimus/i.test(line) && !hasTrialPrimary(pool, (record) => /依维莫司|everolimus/i.test(record.title))) {
    return copy.everolimus
  }
  if (/VITAL/i.test(line)) {
    const primary = findPrimary(line, pool, question)
    if (!primary) return copy.unsourced
    return bind(line, [primary], false, copy)
  }
  if (CLOCK_NAME_RE.test(line)) {
    const named = ['Horvath', 'Hannum', 'PhenoAge', 'GrimAge', 'DunedinPACE'].filter((name) => line.includes(name))
    const clocks = clockRecords(line, pool)
    if (!named.length || clocks.length !== named.length) return null
    return bind(line, clocks, false, copy)
  }
  return null
}

function bind(line, records, secondaryNote, copy) {
  const stripped = line.replace(CITE_RE, '').replace(CITE_TOKEN_RE, '').replace(/\s{2,}/g, ' ').trim()
  const keys = []
  for (const record of records) {
    if (record && !keys.includes(record.key)) keys.push(record.key)
  }
  let next = stripped
  if (secondaryNote && keys.length && !next.includes(copy.secondary.trim())) next = `${next}${copy.secondary}`
  if (keys.length) next = `${next} ${keys.map((key) => `{{cite:${key}}}`).join('')}`
  return next.trim()
}

function markerRecords(line, byIndex) {
  return [...line.matchAll(/\[(?:来源|source|源|P)\s*(\d+)\]/gi)]
    .map((match) => byIndex.get(Number(match[1])))
    .filter(Boolean)
}

function rewriteSentence(sentence, ctx) {
  const line = sentence.trim()
  if (!line) return sentence
  const special = rewriteSpecial(line, ctx.pool, ctx.copy, ctx.question)
  if (special != null) return special
  const cited = markerRecords(line, ctx.byIndex).filter((record) => !record.rejected && record.title)
  if (!needsPrimary(line) && /随机对照|不能预防|大型试验/.test(line)) {
    const primary = findPrimary(line, ctx.pool, ctx.question)
    if (primary) return bind(line, [primary], false, ctx.copy)
    return line.replace(CITE_RE, '').replace(/\s{2,}/g, ' ').trim()
  }
  if (needsPrimary(line)) {
    const primary = findPrimary(line, ctx.pool, ctx.question)
    if (!primary) return ctx.copy.unsourced
    return bind(line, [primary], false, ctx.copy)
  }
  const kept = []
  let secondary = false
  for (const record of cited) {
    if (isJournal(record)) {
      if (!matchesQuestion(record, ctx.question)) continue
      kept.push(record)
      continue
    }
    kept.push(record)
    if (/抑制|风险|出血|延长|观察到|试验|剂量|通路|激活/.test(line)) secondary = true
  }
  if (!kept.length) return line.replace(CITE_RE, '').replace(/\s{2,}/g, ' ').trim()
  return bind(line, kept, secondary, ctx.copy)
}

function rewriteLine(line, ctx) {
  if (/^\s*\|/.test(line)) {
    const replaced = rewriteSentence(line, ctx)
    return replaced === line.trim() ? line : replaced
  }
  const parts = line.split(/(。)/)
  let out = ''
  for (let i = 0; i < parts.length; i += 2) {
    const sentence = parts[i] || ''
    const delimiter = parts[i + 1] || ''
    if (!sentence.trim()) {
      out += sentence + delimiter
      continue
    }
    let next = rewriteSentence(sentence, ctx)
    if (delimiter === '。' && next.endsWith('。')) next = next.slice(0, -1)
    out += next + delimiter
  }
  return out
}

function redactClockCatalog(body, pool, copy) {
  if (!CLOCK_NAME_RE.test(body)) return body
  const lines = body.split('\n')
  const kept = []
  let skippingTable = false
  let removed = false
  for (const line of lines) {
    const names = CLOCK_NAME_RE.test(line) || /时钟类型/.test(line)
    const supported = [...line.matchAll(CITE_TOKEN_RE)].some((match) => {
      const record = pool.find((item) => item.key === match[1])
      return record && /horvath|hannum|phenoage|grimage|dunedin|methylation clock|表观遗传时钟/i.test(record.title)
    })
    if (names && !supported) {
      skippingTable = /^\s*\|/.test(line)
      removed = true
      continue
    }
    if (skippingTable && /^\s*\|/.test(line) && !supported) {
      removed = true
      continue
    }
    skippingTable = false
    kept.push(line)
  }
  if (!removed) return body
  const joined = kept.join('\n')
  const sentence = /\{\{cite:/.test(joined) ? copy.clocksWithOther : copy.clocksBare
  return `${sentence}\n\n${joined}`.replace(/\n{3,}/g, '\n\n').trim()
}

function visibleItem(record) {
  return {
    key: record.key,
    title: record.title,
    pmid: record.pmid || '',
    doi: record.doi || '',
    url: record.url || '',
    kind: record.kind || (record.fromCatalog ? 'pubmed' : ''),
    journal: record.journal || '',
    pubdate: record.pubdate || '',
    page: record.page || '',
    evidenceType: record.evidenceType,
    evidenceTypeKey: record.evidenceTypeKey,
  }
}

function collectReferences(body, pool) {
  const ordered = []
  const seen = new Set()
  for (const match of body.matchAll(CITE_TOKEN_RE)) {
    const record = pool.find((item) => item.key === match[1] && !item.rejected && item.title)
    if (!record || seen.has(record.key)) continue
    seen.add(record.key)
    ordered.push(record)
  }
  return ordered
}

function renumber(body, references) {
  const index = new Map(references.map((record, i) => [record.key, i + 1]))
  return body.replace(CITE_TOKEN_RE, (raw, key) => {
    const n = index.get(key)
    return n ? `[来源${n}]` : ''
  }).replace(/[ \t]{2,}/g, ' ').replace(/ +([。，])/g, '$1').trim()
}

function relatedFrom(pool, usedKeys, question) {
  const rows = []
  const seen = new Set(usedKeys)
  for (const record of pool) {
    if (record.fromCatalog || record.rejected || !record.title || seen.has(record.key)) continue
    if (!isJournal(record) || !matchesQuestion(record, question)) continue
    seen.add(record.key)
    rows.push(record)
    if (rows.length >= 3) break
  }
  return rows
}

export function auditConsultAnswer({
  question = '',
  body = '',
  candidates = [],
  lang = 'zh',
  checkedPrimaries = CHECKED_PRIMARIES,
  rejectPmids = [],
} = {}) {
  const copy = copyFor(lang)
  const rejected = new Set((rejectPmids || []).map(String))
  const list = Array.isArray(candidates) ? candidates : candidatesFromMeta(candidates)
  const normalized = list.map((item, i) => normalizeCandidate(item, i + 1, lang, rejected))
  const byIndex = new Map(normalized.map((record) => [record.sourceIndex, record]))
  const stripped = stripModelBibliography(body)
  const pool = [...normalized]
  for (const primary of checkedPrimaries || []) {
    if (typeof primary.when === 'function' && !primary.when(question, stripped)) continue
    if (rejected.has(String(primary.pmid || ''))) continue
    if (pool.some((record) => record.pmid && record.pmid === String(primary.pmid))) continue
    pool.push(normalizeCandidate({ ...primary, kind: 'pubmed', fromCatalog: true }, 0, lang, rejected))
    pool[pool.length - 1].fromCatalog = true
  }
  const ctx = { pool, byIndex, copy, question }
  const rewritten = stripped.split('\n').map((line) => rewriteLine(line, ctx)).join('\n')
  const withClocks = redactClockCatalog(rewritten, pool, copy)
  const referenceRecords = collectReferences(withClocks, pool)
  const bodyOut = renumber(withClocks, referenceRecords)
  const used = new Set(referenceRecords.map((record) => record.key))
  const relatedRecords = relatedFrom(pool, used, question)
  return {
    body: bodyOut,
    references: referenceRecords.map(visibleItem),
    relatedReading: relatedRecords.map(visibleItem),
    audit: {
      candidateCount: normalized.length,
      referenceCount: referenceRecords.length,
      droppedUnusedOrIrrelevant: Math.max(0, normalized.filter((record) => !record.rejected).length - referenceRecords.filter((record) => !record.fromCatalog).length),
    },
  }
}

export function presentProfessionalAnswer(input) {
  const audited = auditConsultAnswer(input)
  return {
    content: audited.body,
    sources: audited.references,
    relatedReading: audited.relatedReading,
    audit: audited.audit,
  }
}

function formatItem(item) {
  const bits = [`- [${item.evidenceType}] ${item.title}`]
  if (item.pmid) bits.push(`PMID ${item.pmid}`)
  if (item.doi) bits.push(`DOI ${item.doi}`)
  if (item.url) bits.push(item.url)
  return bits.join(' ')
}

export function formatAuditedConsultText(audited, lang = 'zh') {
  const copy = copyFor(lang)
  const lines = [String(audited?.body || '').trim(), '']
  if (audited?.references?.length) {
    lines.push(`${copy.refsHeading}:`)
    for (const item of audited.references) lines.push(formatItem(item))
    lines.push('')
  }
  if (audited?.relatedReading?.length) {
    lines.push(`${copy.relatedHeading}:`)
    for (const item of audited.relatedReading) lines.push(formatItem(item))
    lines.push('')
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

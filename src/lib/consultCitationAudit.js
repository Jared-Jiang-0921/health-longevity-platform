/**
 * 专业咨询展示前的引用审计。网站咨询和连接器共用这一套规则。
 *
 * 检索命中只作为候选。正文里的 [来源N] 是唯一能进入「参考文献」的路径，
 * 而且仍要过题干相关性和证据层级。审计不通过时改写正文，不把原回答原样送出去。
 * 不编造 PMID、DOI 或试验数据。已在本站证据页核对过的主键，只在正文点名且题干匹配时补上。
 *
 * 对任意问题都适用的展示规则：
 * - 点名试验、具体人数或终点数字、方法学或试验结果，不能只靠教科书、讲义或科普书；
 *   留下该主张时，「参考文献」里要有对得上的原始论文或官方报告，否则改写掉主张。
 * - 正文仍在讲研究、试验或文献发现，而又没有任何参考文献时，写明「本节未附参考文献」。
 *   这条仍由审计改写正文。页面和连接器另外共用同一套提示，不另写一套取舍规则。
 * - 来源类型按文献本身标注，同一条规则用于「参考文献」和「相关阅读」。
 *   题名、Cochrane 记录、出版类型或其他等价元数据写明综述或荟萃时标为系统综述；
 *   期刊原始研究标为原始研究。动物实验没有这些综述标记时仍标为原始研究。
 *   出版类型为社论、评论或读者来信时标为「社论/评论」，不能标成原始研究。
 * - 正文如果陈述后来的综述或荟萃分析里的发现，「参考文献」里要有对得上的综述或荟萃来源。
 *   另一篇原始试验不能顶上，更早的综述也不能顶上后来的荟萃；只出现在「相关阅读」里的条目也不算支撑。
 *   年份下限取正文里已引用的原始研究、「某年前后/之后」，以及正文点名且已核对的主键试验年份。
 *   候选没写出版年，或 [来源N] 没指到那条主键时，仍用这个下限。
 *   下限算不出来时，不能把后来或更新后的荟萃改绑到任意一篇综述。对不上就改写，不转述该发现。
 *   「荟萃分析后不再有统计学意义」这种没有「发现/显示」的说法，包括表格单元格，同样算这类发现。
 *   后来或更新分析写在表格的一列、对应发现写在另一列时，整行仍是一条主张。
 *   小节标题上的 [来源N] 也算这行的引用。竖线不能把名词和结果拆开。
 *   「更新后的荟萃分析」「更新后的汇总分析」，以及「加入大型试验后结论被削弱」，同样算后来的发现。
 *   「某年之后加入的大样本研究」「后来又有 N 项随机对照试验」「大型更新后不再有统计学显著获益」
 *   「还保留的一点信号」，也算后来的发现。单项试验或更早综述不能支撑这些数字或更新结论。
 *   表格里的「后续更新荟萃分析」以及相近说法（后续的更新荟萃、后来更新汇总）同样算后来的发现。
 *   「纳入 VITAL 等大型研究后不再有统计学意义」「更新后证据减弱」
 *   「在更新后的荟萃分析里还留下的一点信号」也算后来的发现。
 *   「后来新增多项大型随机对照试验后」即使后面没有写出结论，以及
 *   「可能有小幅下降，但效果很小，证据还不够硬」，也算后来的发现。
 *   小节标题写「变化」或「更新轨迹」时，后面的后来试验分句同样算。
 *   「随着大型试验加入，结论已经改变」「更新方向」和「很小的获益或下降信号」，也算后来的发现。
 *   「唯一还留着的口子」「还留着的口子」，以及「可能小幅降低癌症死亡风险，但效应小」，
 *   同样算残余的癌症死亡弱信号。没有晚于已引用原始研究的系统综述或荟萃时改写整句。
 *   「唯一还需要说清的尾巴」「不是完全没作用」「不等于完全没作用」「获益幅度太小」，
 *   以及「可能降低癌症死亡」旁边的「弱信号」，也是同一类残余获益。引号可以夹在这些词中间。
 *   没有更晚的系统综述或荟萃时，这些残余仍整句改写。
 *   「不等于完全没作用」和「不是完全没作用」是同一类，以后每次审计都按这个措辞类处理，不限于某一句原文。
 *   没有晚于已引用原始研究、且对得上的系统综述或荟萃时，只删除「不等于完全没作用」这个分句，
 *   保留后面的限度说明和它已有的来源，不整句换成「此处不转述这些发现」。
 *   句中若还有别的残余获益，仍整句改写。有对得上且更晚的系统综述或荟萃时，保留残余说法并改绑到那篇综述。
 *   句子后半如果还留着「这个信号不足以…」，和前半一起改写，不把后半截拼在改写句后面。
 *   只在相关阅读里、且早于这个下限的 Cochrane，不能当作后来的证据。
 *   对不上后来的来源就改写整行或该分句，不转述该发现。单一试验或更早综述不能顶上。
 *   正文点名 Cochrane 时，只能绑到 Cochrane 记录；对不上就改写。
 * - 跑题检索不进「参考文献」；用得上但正文没引用的，最多 3 条放进「相关阅读」。
 *   题干问成年人时，只研究儿童或青少年的文献不算同题，不能进参考文献，也不能支撑后来的荟萃。
 *   题干问健康成年人补充维生素 D 以降低心血管或癌症风险时，非透析慢性肾病人群，
 *   初诊 2 型糖尿病中的维生素 D 代谢物观察研究，以及以 2 型糖尿病发病或糖尿病预防为主终点的
 *   补充试验或荟萃（含 VITAL 糖尿病附属分析），也不算同题。成人的心血管或癌症大型试验、
 *   成人死亡综述和骨折综述仍可留下。点名 D-Health 或 NEJM 的句子只绑到题名或期刊对得上的原始论文。
 *   句子或表格行在讲 VITAL 的 eGFR / 肾功能分层时，只绑到题名已经写明该分层的论文。
 *   候选里没有这篇分层论文时，不改绑到 VITAL 主论文，也不编造 PMID。
 *   不是分层的 VITAL 主结果仍只绑 VITAL 主论文。
 *   鱼油或 ω-3 的结果不能绑到维生素 D 主键；只有池里有 ω-3 主键时才保留该主张。
 *   「更新后的证据方向」若只是某一大型试验自己的限度，去掉这层说法，保留该试验自己的限度。
 * - 同一句同时断言心血管终点（心血管事件、心血管病或心血管疾病）和侵袭性癌症时，
 *   挂上的来源要合在一起盖住这两个终点。网站咨询和连接器以后的每次引用审计都走这一条，
 *   不看题干是不是某一道维生素 D 问题，也不对照某一句原文。
 *   当前来源只盖住其中一个、而候选里已有论文报告另一个时，补上那个来源；没有这样的候选时，
 *   把句子收窄到已附来源实际报告的终点，不编造 PMID。癌症死亡不是侵袭性癌症。
 *   句子里没有来源编号时，不新加来源，也不因双终点删词。
 *   复述题干的问句不是双终点主张：句子在复述所问（你问、你的问题、所问、问题是、题目是），
 *   并且用能不能、能否、是否、要不要、吗或问号发问，又没有报告试验结果。
 */

import { lookupPmidRecords } from './consultCitationVerify.js'

const CITE_RE = /\[(?:来源|source|源|P)\s*(\d+)\]/gi
const CITE_TOKEN_RE = /\{\{cite:([^}]+)\}\}/g
const CLOCK_NAME_RE = /Horvath|Hannum|PhenoAge|GrimAge|DunedinPACE/
const MIRROR_RE = /(?:z-?library|z-?lib|1lib|libgen|annas-archive|zlib)\.[a-z0-9.-]+|(?:z-?library|z-?lib|1lib|libgen|annas-archive)/i

const LABELS = {
  zh: {
    primary: '原始研究',
    review: '系统综述',
    commentary: '社论/评论',
    regulatory: '监管文件',
    textbook: '教科书/讲义',
    popular: '科普书',
  },
  en: {
    primary: 'Primary study',
    review: 'Systematic review',
    commentary: 'Editorial or comment',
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
    named: '正文提到一项具体试验或项目的结果，但没有可核对的原始论文或官方报告，故不点名，也不转述其结果。',
    quantitative: '有来源给出具体人数、实验室数量或终点数字，但没有可核对的原始论文或官方报告，此处不转述这些数字。',
    method: '有来源转述方法学或试验结果，但没有可核对的原始论文或官方报告，此处不转述该结果。',
    literature: '有句子提到研究或文献里的发现，但没有可核对的出处，此处不转述这些发现。',
    synthesis: '有句子提到后来的综述或荟萃分析中的发现，但没有可核对的对应文献，此处不转述这些发现。',
    emptyNotice: '本节未附参考文献。',
    retrievalErrorNotice: '文献检索没有完成。本节未附参考文献。',
    retrievalErrorOnly: '文献检索没有完成。',
    knownHeading: '已知',
    unknownHeading: '未知',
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
    named: 'A named trial or program result was mentioned, but no primary paper or official report was retrieved, so it is not named and its results are not restated.',
    quantitative: 'Specific counts or endpoint numbers were mentioned, but no primary paper or official report was retrieved, so those numbers are not restated.',
    method: 'A methods or trial result was mentioned, but no primary paper or official report was retrieved, so that result is not restated.',
    literature: 'A sentence reported a literature finding, but no citable source was retrieved, so that finding is not restated.',
    synthesis: 'A sentence reported a finding from a later review or meta-analysis, but no citable matching source was retrieved, so that finding is not restated.',
    emptyNotice: 'This section has no reference list.',
    retrievalErrorNotice: 'Literature retrieval did not finish. This section has no reference list.',
    retrievalErrorOnly: 'Literature retrieval did not finish.',
    knownHeading: 'Known',
    unknownHeading: 'Not restated',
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

export function mergeCheckedPrimaries(extra) {
  const merged = CHECKED_PRIMARIES.slice()
  const seen = new Set(CHECKED_PRIMARIES.map((item) => String(item.pmid || '')))
  for (const item of extra || []) {
    const pmid = String(item?.pmid || '').replace(/\D/g, '')
    const doi = String(item?.doi || '').trim()
    if ((!pmid && !doi) || (pmid && seen.has(pmid))) continue
    if (pmid) seen.add(pmid)
    merged.push({
      pmid,
      doi,
      title: String(item?.title || '').slice(0, 200),
      evidenceTypeKey: 'primary',
      when(question, body) {
        const blob = `${question}\n${body}`
        if (pmid && blob.includes(pmid)) return true
        if (doi && blob.toLowerCase().includes(doi.toLowerCase())) return true
        return false
      },
    })
  }
  return merged
}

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

function flattenTypeValues(raw, out) {
  if (raw == null || raw === '') return
  if (Array.isArray(raw)) {
    for (const item of raw) flattenTypeValues(item, out)
    return
  }
  if (typeof raw === 'object') {
    flattenTypeValues(raw.pubType ?? raw.pubtype ?? raw.publicationType ?? raw.publicationTypes, out)
    return
  }
  const text = String(raw).trim()
  if (text) out.push(text)
}

function typeText(item) {
  const chunks = []
  const fields = [
    item?.publicationTypes,
    item?.publicationType,
    item?.publication_types,
    item?.pubtype,
    item?.pubType,
    item?.pubtypes,
    item?.pub_type,
    item?.articleType,
    item?.articleTypes,
    item?.pubTypeList,
  ]
  for (const field of fields) flattenTypeValues(field, chunks)
  return chunks.join(' ')
}

function publicationTypesIndicateReview(types) {
  const blob = String(types || '')
  if (!blob.trim()) return false
  if (/系统综述|系统评价|荟萃|元分析/.test(blob)) return true
  if (/(?:^|[\s,;，；/])综述(?:$|[\s,;，；/])/.test(blob)) return true
  return /\b(?:systematic\s+reviews?|meta-?\s*analyses|meta-?\s*analysis|scoping\s+reviews?|narrative\s+reviews?|literature\s+reviews?|umbrella\s+reviews?|reviews?)\b/i.test(blob)
}

function publicationTypesIndicateCommentary(types) {
  const blob = String(types || '')
  if (!blob.trim()) return false
  if (/\b(?:editorials?|comments?|letters?)\b/i.test(blob)) return true
  return /(?:^|[\s,;，；/])(?:社论|述评|读者来信|来信|评论)(?:$|[\s,;，；/])/.test(blob)
}

function titleIndicatesReview(title) {
  return /systematic review|meta-analysis|meta analysis|scoping review|narrative review|literature review|umbrella review|\ba review\b|\breview of\b|系统综述|系统评价|荟萃/i.test(title || '')
}

/**
 * 来源类型跟文献本身走。系统综述只在题名、Cochrane 记录、出版类型或期刊名写明综述/荟萃时使用。
 * 社论、评论、读者来信先看出版类型：有 PMID 或被写成原始研究，也不能盖过这三类。
 * 其余期刊论文标为原始研究，动物实验不会因为只是一篇论文就被标成系统综述。
 * 「参考文献」和「相关阅读」都用这个结果。
 */
function evidenceTypeKeyOf(item, title) {
  const types = typeText(item)
  const blob = `${title} ${item?.url || ''} ${item?.journal || ''} ${types}`
  if (publicationTypesIndicateCommentary(types)) return 'commentary'
  if (item?.kind === 'cochrane' || publicationTypesIndicateReview(types)) return 'review'
  if (/cochrane database of systematic reviews|cochrane database syst rev/i.test(blob)) return 'review'
  if (/fda\.gov|ema\.europa|nmpa\.gov(?:\.cn)?|gov\.uk|药品说明书|prescribing information|监管文件|regulatory document/i.test(blob)) {
    return 'regulatory'
  }
  if (titleIndicatesReview(title)) return 'review'
  const explicit = String(item?.evidenceTypeKey || '')
  if (['primary', 'review', 'commentary', 'regulatory', 'textbook', 'popular'].includes(explicit)) return explicit
  const strongPrimary = /randomized|randomised|placebo-controlled|cohort study|case-control|cross-sectional|\bmice\b|\bmouse\b|\bmurine\b|\brats?\b|小鼠|大鼠|随机对照|安慰剂|队列研究|病例对照/i.test(title)
  const weakReview = /\ban update\b|\boverview\b|\bmini-review\b|state of the art|current perspectives|综述|述评|研究进展/i.test(title)
  if (strongPrimary) return 'primary'
  if (weakReview) return 'review'
  if (/\btrial\b|\bstudy\b|临床试验|临床研究/i.test(title)) return 'primary'
  if (item?.kind === 'pubmed' || item?.kind === 'europepmc' || extractPmid(item)) return 'primary'
  if (/科普|畅销|popular science|lifespan|outlive|超越百岁|长寿逆转|抗衰老的真相|唤醒食物|sinclair|辛克莱|attia|阿蒂亚|greger|格雷格/i.test(`${title} ${item?.url || ''}`)) {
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
    publicationTypes: typeText(item),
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
  for (const item of Array.isArray(meta.evidence) ? meta.evidence : []) push(item, 'evidence_card')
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
    || record.evidenceTypeKey === 'commentary'
    || record.evidenceTypeKey === 'regulatory'
}

const TOKEN_STOP = new Set([
  ...GENERIC,
  '是否', '能否', '如何', '什么', '这个', '一种', '可以', '目前', '没有', '以及', '我们', '他们',
  '因为', '所以', '如果', '已经', '不是', '不会', '不要', '进行', '相关', '不同', '这些', '那些',
  '通过', '一个', '一些', '用于', '不能', '显示', '表明', '发现', '观察', '治疗', '预防', '分析',
  '方法', '影响', '作用', '变化', '水平', '使用', '主要', '终点', '对照', '随机', '安慰', '证据',
  '文献', '参考', '临床', '患者', '疾病', '有效', '安全', '结果', '试验', '研究', 'the', 'and',
  'for', 'with', 'from', 'that', 'this', 'are', 'was', 'were', 'can', 'how', 'what', 'when',
  'have', 'has', 'been', 'not', 'but', 'its', 'their', 'into', 'over', 'under', 'than', 'then',
  'also', 'may', 'might', 'age', 'risk', 'study', 'trial', 'review', 'effect', 'effects',
])

const NAME_STOP = new Set([
  'DNA', 'RNA', 'NAD', 'ATP', 'FDA', 'EMA', 'WHO', 'RCT', 'BMI', 'HIV', 'ICU', 'PMID', 'DOI',
  'USA', 'CDC', 'NIH', 'NHS', 'LDL', 'HDL', 'CNS', 'OTC', 'COVID', 'SARS', 'MERS', 'ALL', 'AND',
  'FOR', 'THE', 'NOT', 'ARE', 'WAS', 'MG', 'IU', 'HR', 'RR', 'OR', 'CI', 'SD', 'SE', 'UK', 'EU', 'US',
])

function distinctiveTokens(text) {
  const raw = expandAliases(text).toLowerCase()
  const lat = raw.match(/[a-z][a-z0-9-]{2,}/g) || []
  const runs = raw.match(/[\u4e00-\u9fff]{2,12}/g) || []
  const cjk = []
  for (const run of runs) {
    if (run.length <= 8) cjk.push(run)
    for (let n = 2; n <= 3; n += 1) {
      for (let i = 0; i + n <= run.length; i += 1) cjk.push(run.slice(i, i + n))
    }
  }
  return [...new Set([...lat, ...cjk].filter((token) => (
    token.length >= 2
    && !TOKEN_STOP.has(token)
    && !GENERIC.has(token)
    && !/[的和与及或了在对为是有不而并其被把将]/.test(token)
  )))]
}

function populationMismatch(record, question) {
  const q = String(question || '')
  const title = `${record?.title || ''} ${record?.journal || ''}`
  const qAdult = /成年人|成人|\badults?\b/i.test(q)
  const qChild = /儿童|青少年|小儿|婴幼儿|儿科|children|\bchild\b|adolescents?|pediatric|paediatric/i.test(q)
  if (!qAdult || qChild) return false
  const tChild = /儿童|青少年|小儿|婴幼儿|儿科|children|\bchild\b|adolescents?|pediatric|paediatric/i.test(title)
  if (!tChild) return false
  const tAdult = /成年人|成人|\badults?\b|postmenopausal|elderly|older\s+(?:men|women|adults)/i.test(title)
  return !tAdult
}

function healthyAdultVitaminDSupplementQuestion(question) {
  const q = String(question || '')
  return /健康\s*成年人|健康\s*成人|healthy\s+adults/i.test(q)
    && /补充|supplement(?:ation|s)?/i.test(q)
    && /维生素\s*D|vitamin\s*d/i.test(q)
    && /心血管|癌症|cancer|cardiovascular/i.test(q)
}

function diabetesIncidenceFocus(title) {
  return /incident\s+(?:type\s*2\s+)?diabetes|incidence\s+of\s+(?:type\s*2\s+)?diabetes|(?:type\s*2\s+)?diabetes\s+incidence|prevention\s+of\s+(?:type\s*2\s+)?diabetes|preventing\s+(?:type\s*2\s+)?diabetes|diabetes\s+prevention|VITAL-T2D|T2D\s+ancillary|2\s*型糖尿病发病|(?:2\s*型)?糖尿病发病|预防(?:2\s*型)?糖尿病/i.test(title)
}

function diseasePopulationMismatch(record, question) {
  if (!healthyAdultVitaminDSupplementQuestion(question)) return false
  const title = `${record?.title || ''} ${record?.journal || ''}`
  if (/chronic\s+kidney|\bckd\b|not\s+requiring\s+dialysis|\bdialysis\b|肾(?:脏)?病|透析|慢性肾病/i.test(title)) {
    return true
  }
  if (/newly\s+diagnosed[\s\S]{0,80}type\s*2\s+diabetes|type\s*2\s+diabetes[\s\S]{0,80}newly\s+diagnosed|初诊[\s\S]{0,16}(?:2\s*型)?糖尿病|新诊断[\s\S]{0,16}(?:2\s*型)?糖尿病/i.test(title)) {
    return true
  }
  if (diabetesIncidenceFocus(title)) return true
  const diabetesPop = /type\s*2\s+diabetes|\bt2d\b|2\s*型糖尿病|糖尿病/i.test(title)
  const metaboliteObs = /metabolites?|prospective\s+study|observational|队列研究|观察性/i.test(title)
  const supplementationTrial = /supplement(?:ation|s)?|randomized|randomised|随机|补充/i.test(title)
  return diabetesPop && metaboliteObs && !supplementationTrial
}

function relevance(record, question) {
  if (populationMismatch(record, question) || diseasePopulationMismatch(record, question)) return 'no'
  const blob = `${record.title || ''} ${record.journal || ''}`
  const keys = questionEntityKeys(question)
  if (keys.length) return keys.some((key) => entityHit(blob, key)) ? 'yes' : 'no'
  const q = distinctiveTokens(question)
  const t = distinctiveTokens(blob)
  if (!q.length || !t.length) return 'unknown'
  if (q.some((token) => t.includes(token))) return 'yes'
  const qCjk = q.some((token) => /[\u4e00-\u9fff]/.test(token))
  const tCjk = t.some((token) => /[\u4e00-\u9fff]/.test(token))
  const qLat = q.some((token) => /[a-z]/i.test(token))
  const tLat = t.some((token) => /[a-z]/i.test(token))
  if (qCjk !== tCjk && qLat !== tLat) return 'unknown'
  if ((qCjk && tCjk) || (qLat && tLat)) return 'no'
  return 'unknown'
}

function onTopic(record, question, cited) {
  const rel = relevance(record, question)
  if (rel === 'yes') return true
  if (rel === 'no') return false
  return Boolean(cited)
}

function matchesQuestion(record, question) {
  return relevance(record, question) === 'yes'
}

function isLimitLine(line) {
  return /不能等同|不能直接|没有足够|并不支持|不支持|尚未|不能外推|不是临床终点|不能单独|没有看到|不足以|尚不能|不宜外推|does not support|do not support|cannot be extrapolated|is not a clinical endpoint|not enough evidence|does not prove/i.test(line)
}

function needsPrimary(line) {
  if (isLimitLine(line) && !/VITAL|妇女健康倡议|\bWHI\b|\bITP\b|单次口服|单次人体|\d+(?:\.\d+)?\s*%|\d+(?:\.\d+)?\s*mg/i.test(line)) {
    return false
  }
  return /单次口服|单次人体|随机对照|随机、|双盲|安慰剂对照|HR\s*\d|风险比|万人|纳入\s*[\d,，]|老年小鼠|动物实验|动物研究|小鼠实验|小鼠里|延长[^。\n]{0,12}寿命|最大寿命|中位寿命|\d+(?:\.\d+)?\s*mg/i.test(line)
}

function lineNamesDHealth(line) {
  return /D-Health|DHealth/i.test(line)
}

function lineNamesNejm(line) {
  return /\bNEJM\b|N\s*Engl\s*J\s*Med|新英格兰/i.test(line)
}

function recordIsDHealth(record) {
  return /D-Health|DHealth/i.test(`${record?.title || ''} ${record?.journal || ''}`)
}

function recordIsNejmVitaminD(record) {
  if (record?.pmid === '30415637') return false
  const blob = `${record?.title || ''} ${record?.journal || ''}`
  if (/\bNEJM\b|N\s*Engl\s*J\s*Med|New England Journal/i.test(blob)) return true
  return record?.pmid === '30415629'
}

function namedTrialConstraint(record, line) {
  const wantsDHealth = lineNamesDHealth(line)
  const wantsNejm = lineNamesNejm(line)
  if (!wantsDHealth && !wantsNejm) return null
  if (wantsDHealth && !wantsNejm) return recordIsDHealth(record)
  if (wantsNejm && !wantsDHealth) return recordIsNejmVitaminD(record)
  return recordIsDHealth(record) || recordIsNejmVitaminD(record)
}

function isVitalKidneySubgroupClaim(line) {
  const bare = stripCites(line)
  if (!/维生素\s*D|vitamin\s*d|\bVITAL\b/i.test(bare)) return false
  if (!/eGFR|肾小球滤过|肾功能|kidney function|renal function/i.test(bare)) return false
  return /分层|亚组|subgroup|by\s+eGFR|不同肾功能|基线肾功能|肾功能水平/i.test(bare)
}

function recordIsVitalEgfrSubgroup(record) {
  const title = String(record?.title || '')
  if (!/eGFR|glomerular filtration|肾功能/i.test(title)) return false
  if (!/vitamin\s*d|维生素\s*D|\bVITAL\b/i.test(title)) return false
  return /\bVITAL\b|subgroup|stratified|by\s+eGFR|分层/i.test(title)
}

function findVitalEgfrSubgroup(pool, question) {
  return pool.find((record) => (
    !record.rejected
    && record.evidenceTypeKey === 'primary'
    && matchesQuestion(record, question)
    && recordIsVitalEgfrSubgroup(record)
  )) || null
}

function supportsPrimaryClause(record, line) {
  const title = record.title || ''
  if (isVitalKidneySubgroupClaim(line)) return recordIsVitalEgfrSubgroup(record)
  if (/VITAL/i.test(line)) {
    if (recordIsVitalEgfrSubgroup(record)) return false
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
  const namedTrial = namedTrialConstraint(record, line)
  if (namedTrial != null) return namedTrial && record.evidenceTypeKey === 'primary'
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

function acceptStudyName(name) {
  if (/^[A-Z]{3,12}$/.test(name)) return !NAME_STOP.has(name)
  const words = String(name || '').trim().split(/\s+/)
  if (words.length >= 2 && words.every((word) => /^[A-Z]/.test(word)) && name.length >= 8) return true
  return false
}

function namedStudies(line) {
  const names = []
  const suffix = '(?:trial|study|program|cohort|initiative|试验|研究项目|研究计划|研究|项目|计划|队列|倡议)'
  const english = new RegExp(`\\b([A-Z][A-Za-z0-9-]+(?:\\s+[A-Z][A-Za-z0-9-]+){0,4})\\s+${suffix}\\b`, 'g')
  for (const match of line.matchAll(english)) {
    const name = match[1].trim()
    if (acceptStudyName(name)) names.push(name)
  }
  const acronym = new RegExp(`\\b([A-Z]{3,12})\\s*${suffix}`, 'g')
  for (const match of line.matchAll(acronym)) {
    if (!NAME_STOP.has(match[1])) names.push(match[1])
  }
  const quoted = new RegExp(`[《「“"]([^》」”"]{2,40})[》」”"]\\s*${suffix}`, 'g')
  for (const match of line.matchAll(quoted)) names.push(match[1].trim())
  return [...new Set(names.filter((name) => name && !NAME_STOP.has(name)))]
}

function titleHasName(record, name) {
  const title = String(record?.title || '')
  if (!name || name.length < 2) return false
  return title.toLowerCase().includes(String(name).toLowerCase())
}

function hasHardNumber(line) {
  return /(?:\d[\d,，]*\s*(?:名|例|人|只|头|位))|(?:[一二三四五六七八九十两]\s*个\s*(?:独立)?(?:实验室|研究中心|中心|站点))|(?:\d+\s*个\s*(?:独立)?(?:实验室|研究中心|站点))|(?:\b(?:HR|OR|RR|SHR)\b\s*[=:：]?\s*\d)|(?:\d+(?:\.\d+)?\s*%)|(?:\bn\s*=\s*\d+)|(?:纳入\s*[\d,，]{2,})|(?:随访[^。\n]{0,8}\d+\s*(?:年|个月|周))|(?:中位随访)|(?:\bAUC\b\s*(?:为|=|of)?\s*\d)|(?:\d+(?:\.\d+)?\s*万\s*(?:余)?\s*(?:人|名|例))|(?:\d[\d,]*\s+(?:mice|rats|adults|participants|patients|subjects|women|men)\b)|(?:\d+\s+(?:independent\s+)?(?:laboratories|labs|centers|sites)\b)/i.test(line)
}

function speciesOf(text) {
  const blob = String(text || '')
  return {
    animal: /小鼠|大鼠|动物实验|动物研究|动物模型|\bmice\b|\bmouse\b|\bmurine\b|\brats?\b/i.test(blob),
    human: /人体|患者|受试者|成年人|成人|志愿者|女性|男性|万人|余人|\bhumans?\b|\bpatients?\b|\badults?\b|\bwomen\b|\bmen\b|\bparticipants?\b/i.test(blob),
  }
}

function speciesOk(record, line) {
  const claim = speciesOf(line)
  const title = speciesOf(record.title || '')
  if (claim.animal && !claim.human && !title.animal) return false
  if (claim.human && !claim.animal && title.animal && !title.human) return false
  return true
}

function isMethodOrTrialResult(line) {
  return /验证队列|训练集|受试者工作特征|\bAUC\b|C-?statistic|灵敏度为|特异度|相关系数|结果一致|主要终点[^。\n]{0,24}(?:下降|降低|升高|改善|增加|减少|阴性|阳性|无显著|无差异)|(?:研究|试验)(?:显示|表明|发现|报告)|观察到[^。\n]{0,30}(?:改善|延长|降低|升高|缩短|增加|减少)|与[^。\n，]{0,20}(?:死亡|发病)风险(?:相关|有关)|reported\s+(?:a|an|that)|methods?\s+paper|validation cohort/i.test(line)
}

function isFindingClause(part) {
  return /研究显示|研究表明|研究提示|试验表明|试验显示|文献报道|文献指出|已有研究|已有文献|做过探索|早期信号|人群探索|疾病人群[^。\n]{0,16}探索|探索性研究|早期研究|早期试验|人体试点|已有试点|试点研究/.test(part)
}

function stripLimitWords(line) {
  return String(line || '').replace(/不能等同|不能直接|没有足够|并不支持|不支持|尚未|不能外推|不是临床终点|不能单独|没有看到|不足以|尚不能|不宜外推|does not support|do not support|cannot be extrapolated|is not a clinical endpoint|not enough evidence|does not prove/gi, '')
}

function isStrongClaim(line) {
  if (namedStudies(line).length) return true
  if (hasHardNumber(line)) return true
  if (!isMethodOrTrialResult(line)) return false
  if (!isLimitLine(line)) return true
  return isMethodOrTrialResult(stripLimitWords(line))
}

function isOfficialRecord(record) {
  return record.evidenceTypeKey === 'primary' || record.evidenceTypeKey === 'regulatory'
}

function looksLikeStudyReport(record) {
  const blob = `${record.title || ''} ${typeText(record)}`
  return /randomized|randomised|placebo-controlled|\btrial\b|cohort study|case-control|\bmice\b|\bmouse\b|\bmurine\b|\brats?\b|小鼠|大鼠|随机|安慰剂|队列|临床试验/i.test(blob)
}

function primaryRank(record, line) {
  let score = 0
  if (namedStudies(line).some((name) => titleHasName(record, name))) score += 5
  if (record.fromCatalog) score += 3
  if (looksLikeStudyReport(record)) score += 2
  if (speciesOk(record, line)) score += 1
  return score
}

function supportIsSpecific(line, record) {
  if (/VITAL|妇女健康倡议|Women's Health Initiative|\bWHI\b|\bITP\b|Interventions Testing Program|依维莫司|everolimus|单次口服|单次人体|健康男性单次/i.test(line)) {
    return true
  }
  if ((lineNamesDHealth(line) || lineNamesNejm(line)) && namedTrialConstraint(record, line)) return true
  if (/中年|middle-aged/i.test(line) && /中年|middle-aged/i.test(record.title || '')) return true
  if (/小鼠|动物实验|动物研究/.test(line) && /mouse|mice|murine|小鼠/i.test(record.title || '')) return true
  return namedStudies(line).some((name) => titleHasName(record, name))
}

function findPrimary(line, pool, question) {
  const matches = pool.filter((record) => (
    !record.rejected
    && record.evidenceTypeKey === 'primary'
    && matchesQuestion(record, question)
    && supportsPrimaryClause(record, line)
  ))
  if (!matches.length) return null
  matches.sort((a, b) => primaryRank(b, line) - primaryRank(a, line))
  const best = matches[0]
  if (primaryRank(best, line) >= 2 || supportIsSpecific(line, best)) return best
  return null
}

function hasTrialPrimary(pool, predicate) {
  return pool.some((record) => !record.rejected && predicate(record))
}

function fishOilResultClaim(line) {
  return /(?:和|与|及)\s*鱼油(?:均|都)?(?:未|没有|不能|无法)|鱼油(?:均|都)?(?:未|没有|不能|无法)|ω-?\s*3[^。\n]{0,8}(?:未|没有|不能)|omega-?\s*3[^。\n]{0,16}(?:did not|未|没有|不能)/i.test(stripCites(line))
}

function findOmega3Primary(pool) {
  return pool.find((record) => (
    !record.rejected
    && record.evidenceTypeKey === 'primary'
    && record.pmid !== '30415629'
    && (record.pmid === '30415637' || /marine\s+n-?\s*3|n-3\s+fatty|omega-?\s*3\s+fatty/i.test(record.title || ''))
  )) || null
}

function splitFishOilResult(line) {
  const bare = stripCites(line)
  const joint = bare.match(/维生素\s*D\s*(?:和|与|及)\s*鱼油(均未|都不能|都没有|未|没有|不能|无法)/i)
  if (joint) {
    const verb = joint[1]
    const vitaminVerb = verb.replace(/^均|^都/, '')
    const vitaminLine = bare.replace(joint[0], `维生素D${vitaminVerb}`)
    const fishLine = `鱼油${vitaminVerb}${bare.slice(joint.index + joint[0].length)}`.split(/[|｜]/)[0].trim()
    return { vitaminLine, fishLine }
  }
  const only = bare.match(/鱼油(?:均|都)?(?:未|没有|不能|无法)[^。\n|]*/i)
  if (!only) return null
  return {
    vitaminLine: bare.replace(only[0], '').replace(/\|\s*(?=\|)/g, '|').trim(),
    fishLine: only[0].replace(/^鱼油均/, '鱼油').replace(/^鱼油都/, '鱼油').trim(),
  }
}

function lineStillHasVitaminDClaim(line) {
  return /维生素\s*D|vitamin\s*d|\bVITAL\b|25[,，]?\s*0{3}|[0-9]\s*万/i.test(line)
}

function rewriteFishOilResult(line, ctx, nested) {
  const split = splitFishOilResult(line)
  if (!split) return null
  const omega = findOmega3Primary(ctx.pool)
  const keepVitamin = lineStillHasVitaminDClaim(split.vitaminLine)
  if (!omega) {
    if (!keepVitamin) return ctx.copy.unsourced
    return rewriteSentence(split.vitaminLine, ctx, nested, true)
  }
  const parts = []
  if (keepVitamin) parts.push(rewriteSentence(split.vitaminLine, ctx, nested, true))
  parts.push(bind(split.fishLine, [omega], false, ctx.copy))
  return parts.filter(Boolean).join('\n')
}

function stripTrialUpdateLabel(line) {
  if (!/更新后的证据方向/.test(line)) return line
  if (/荟萃|系统综述|系统评价|meta-?analysis|systematic\s+review|结论已经改变|结论已改变/i.test(line)) return line
  if (!/D-Health|DHealth|VITAL|大型随机/i.test(line)) return line
  if (!/未显示|没有看到|未观察到|未预防|没有降低|不支持/i.test(line)) return line
  return line
    .replace(/作为后续大型试验之一[，,]?\s*/g, '')
    .replace(/更新后的证据方向仍是/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}

function dualEndpointText(line) {
  const bare = stripCites(line).replace(/\*\*/g, '')
  const parts = bare.split(/[，,；;]/)
  const kept = parts.filter((part) => !/而非|不能(?:直接)?等同|不能当作|终点不是|不是[^，。\n]{0,12}(?:心血管|癌症)/.test(part))
  return kept.join('，')
}

function textReportsCardiovascularEvents(text) {
  return /主要心血管事件|心血管事件|心血管疾病|心血管病|major cardiovascular events|major cardiovascular disease|cardiovascular events|cardiovascular disease/i.test(text)
}

function isAskedQuestionRestatement(line) {
  const bare = stripCites(line).replace(/\*\*/g, '').trim()
  const framesQuestion = /你问|你的问题|所问|问题是|题目是/.test(bare)
  const questionForm = /能不能|能否|是否|要不要|吗|[？?]/.test(bare)
  if (!framesQuestion || !questionForm) return false
  return !/(?:作为终点|未见|未观察|没有观察|没有看到|均未|均没有|不能预防|没有降低|未降低|显著下降|显著降低|不支持|不能把|did not|no significant)/i.test(bare)
}

function textReportsInvasiveCancer(text) {
  return /侵袭性癌症|invasive cancer|癌症(?!死亡)|(?<![A-Za-z])cancer(?!\s+(?:mortality|death))/i.test(text)
}

function dualEndpointClaim(line) {
  if (isAskedQuestionRestatement(line)) return false
  const bare = dualEndpointText(line)
  if (!bare || !textReportsCardiovascularEvents(bare) || !textReportsInvasiveCancer(bare)) return false
  return /作为终点|硬终点|终点|未见|未观察|没有观察|没有看到|均未|均没有|不能预防|没有降低|未降低|显著下降|显著降低|did not|no significant/i.test(bare)
}

function lineHasAttachedSource(line) {
  return /\[(?:来源|source|源|P)\s*\d+\]|\{\{cite:[^}]+\}\}/i.test(line)
}

function recordReportsCardiovascularEvents(record) {
  return /cardiovascular|心血管/i.test(record?.title || '')
}

function recordReportsInvasiveCancer(record) {
  const title = String(record?.title || '')
  if (!/cancer|癌症/i.test(title)) return false
  const stripped = title.replace(/cancer\s+(?:mortality|death|deaths)|cancers?\s+mortality|癌症死亡|癌症死亡率|死于癌症/gi, '')
  return /cancer|癌症/i.test(stripped)
}

function recordMatchesIntervention(record, line, question) {
  const title = String(record?.title || '')
  const omegaTitle = /marine\s+n-?\s*3|n-3\s+fatty|omega-?\s*3\s+fatty/i.test(title) && !/vitamin\s*d/i.test(title)
  if (record?.pmid === '30415637' || omegaTitle) return /鱼油|omega-?\s*3|n-3/i.test(line)
  if (/维生素\s*D|vitamin\s*d/i.test(`${line}\n${question}`)) return /vitamin\s*d|维生素\s*D/i.test(title)
  return true
}

function endpointCandidate(record, line, ctx) {
  return Boolean(
    record
    && !record.rejected
    && record.title
    && record.evidenceTypeKey === 'primary'
    && matchesQuestion(record, ctx.question)
    && recordMatchesIntervention(record, line, ctx.question)
    && (recordReportsCardiovascularEvents(record) || recordReportsInvasiveCancer(record))
  )
}

function endpointPickScore(record, chosen) {
  let score = record.evidenceTypeKey === 'primary' ? 4 : 0
  if (!recordIsVitalEgfrSubgroup(record)) score += 2
  const missingCv = !chosen.some(recordReportsCardiovascularEvents)
  const missingCancer = !chosen.some(recordReportsInvasiveCancer)
  if (missingCv && recordReportsCardiovascularEvents(record)) score += 1
  if (missingCancer && recordReportsInvasiveCancer(record)) score += 1
  return score
}

function pickEndpointRecord(kind, line, ctx, chosen) {
  const chosenKeys = new Set(chosen.map((record) => record.key))
  const reports = kind === 'cv' ? recordReportsCardiovascularEvents : recordReportsInvasiveCancer
  const matches = ctx.pool.filter((record) => (
    !chosenKeys.has(record.key)
    && endpointCandidate(record, line, ctx)
    && reports(record)
  ))
  matches.sort((a, b) => endpointPickScore(b, chosen) - endpointPickScore(a, chosen))
  return matches[0] || null
}

function removeJoinedPhrase(text, phrase) {
  const join = '\\s*(?:和|与|及|、|或|and)\\s*'
  return text
    .replace(new RegExp(`${join}(?:${phrase})`, 'gi'), '')
    .replace(new RegExp(`(?:${phrase})${join}`, 'gi'), '')
    .replace(new RegExp(phrase, 'gi'), '')
}

function narrowDualEndpointLine(line, { dropCv, dropCancer }) {
  let text = line
  if (dropCancer) {
    text = removeJoinedPhrase(text, '侵袭性癌症')
    text = removeJoinedPhrase(text, 'invasive cancer')
    text = removeJoinedPhrase(text, '癌症(?!死亡)')
    text = removeJoinedPhrase(text, '(?<![A-Za-z])cancer(?!\\s+(?:mortality|death))')
  }
  if (dropCv) {
    text = removeJoinedPhrase(text, '心血管疾病')
    text = removeJoinedPhrase(text, '心血管病')
    text = removeJoinedPhrase(text, '主要心血管事件')
    text = removeJoinedPhrase(text, '心血管事件')
    text = removeJoinedPhrase(text, 'major cardiovascular events')
    text = removeJoinedPhrase(text, 'major cardiovascular disease')
    text = removeJoinedPhrase(text, 'cardiovascular events')
    text = removeJoinedPhrase(text, 'cardiovascular disease')
  }
  return text.replace(/[ \t]{2,}/g, ' ').trim()
}

function coverReportedEndpoints(line, ctx) {
  if (!dualEndpointClaim(line) || isVitalKidneySubgroupClaim(line)) return null
  if (!lineHasAttachedSource(line)) return null
  const chosen = []
  const push = (record) => {
    if (!endpointCandidate(record, line, ctx) || chosen.some((item) => item.key === record.key)) return
    chosen.push(record)
  }
  if (lineNamesDHealth(line) || lineNamesNejm(line)) {
    const named = ctx.pool.find((record) => (
      endpointCandidate(record, line, ctx)
      && namedTrialConstraint(record, line) === true
      && !recordIsVitalEgfrSubgroup(record)
    ))
    if (!named) return null
    push(named)
  } else {
    for (const record of markerRecords(line, ctx.byIndex)) push(record)
  }
  if (!chosen.some(recordReportsCardiovascularEvents)) push(pickEndpointRecord('cv', line, ctx, chosen))
  if (!chosen.some(recordReportsInvasiveCancer)) push(pickEndpointRecord('cancer', line, ctx, chosen))
  if (!chosen.length) return null
  const dropCv = !chosen.some(recordReportsCardiovascularEvents)
  const dropCancer = !chosen.some(recordReportsInvasiveCancer)
  if (dropCv && dropCancer) return null
  const text = (dropCv || dropCancer) ? narrowDualEndpointLine(line, { dropCv, dropCancer }) : line
  if (dropCancer && textReportsInvasiveCancer(dualEndpointText(text))) return null
  if (dropCv && textReportsCardiovascularEvents(dualEndpointText(text))) return null
  return bind(text, chosen, false, ctx.copy)
}

function rewriteSpecial(line, pool, copy, question) {
  if (isVitalKidneySubgroupClaim(line)) {
    const subgroup = findVitalEgfrSubgroup(pool, question)
    if (!subgroup) return copy.unsourced
    return bind(line, [subgroup], false, copy)
  }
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

function limitTail(line) {
  if (/\|/.test(line)) return ''
  const residualCancer = /留着的口子/.test(stripCites(line))
    || isSmallCancerDeathBenefit(line)
    || isResidualWeakBenefit(line)
  const tails = line.split(/[，,；;]/).map((part) => part.replace(CITE_RE, '').trim()).filter((part) => (
    part.length >= 4
    && isLimitLine(part)
    && !hasHardNumber(part)
    && !namedStudies(part).length
    && !isMethodOrTrialResult(stripLimitWords(part))
    && !isFindingClause(part)
    && !/不足以改变|效应量有限|证据还不够|结论已经改变|获益不再成立|很小的/.test(part)
    && !isResidualSignalResidue(part)
    && !(residualCancer && /不能等同|不能直接等同/.test(part))
  ))
  return tails.join('，')
}

function softenStrong(line, copy) {
  const base = namedStudies(line).length
    ? copy.named
    : (hasHardNumber(line) ? copy.quantitative : copy.method)
  const tail = limitTail(line)
  if (!tail || base.includes(tail)) return base
  return `${base}${/^[但而]/.test(tail) ? '' : '，'}${tail}`
}

function bindStrongClaim(line, cited, ctx) {
  const names = namedStudies(line)
  if (names.length) {
    const matches = ctx.pool.filter((record) => (
      !record.rejected
      && record.title
      && isOfficialRecord(record)
      && names.some((name) => titleHasName(record, name))
      && relevance(record, ctx.question) !== 'no'
      && speciesOk(record, line)
    ))
    const picked = matches.find((record) => cited.includes(record)) || matches[0]
    return picked ? bind(line, [picked], false, ctx.copy) : null
  }
  const citedOfficial = cited.find((record) => (
    isOfficialRecord(record)
    && onTopic(record, ctx.question, true)
    && speciesOk(record, line)
  ))
  return citedOfficial ? bind(line, [citedOfficial], false, ctx.copy) : null
}

function isUnsourcedFinding(line) {
  if (/\[(?:来源|source|源|P)\s*\d+\]/i.test(line) || /\{\{cite:/.test(line)) return false
  if (/不转述|未检索到|本节未附|没有可核对|不点名|不写出具体用量/.test(line)) return false
  if (!isFindingClause(line) && !/系统综述指出|荟萃分析显示|动物实验表明|临床试验表明|队列研究发现|the literature reports|a trial reported|studies have reported/i.test(line)) {
    return false
  }
  return true
}

const SYNTHESIS_NOUN = '系统综述|系统评价|荟萃分析|元分析|meta-?\\s*分析|汇总分析|合并分析|更新分析|伞状综述|范围综述|叙述性综述|文献综述|综述|meta-?analyses|meta-?analysis|systematic\\s+reviews?|scoping\\s+reviews?|narrative\\s+reviews?|umbrella\\s+reviews?|literature\\s+reviews?|pooled\\s+analysis'
const SYNTHESIS_VERB = '指出|显示|表明|提示|发现|报告|认为|得出|showed|shown|found|reported|suggested|concluded'
const SYNTHESIS_RESULT = `${SYNTHESIS_VERB}|不再具有统计学意义|不再有统计学意义|失去统计学意义|没有统计学意义|不再显著|no longer statistically significant|no longer significant|not statistically significant`
const LATER_SYNTHESIS = '后来的|随后的|后续的|更新后的|更新的|更新荟萃|更新分析|后来的荟萃|后续荟萃|updated|later|subsequent|newer'

function isAddedTrialsClaim(line) {
  const bare = stripCites(line)
  const count = '\\d+\\s*项\\s*(?:随机对照试验|随机试验|临床试验|RCTs?)'
  if (new RegExp(`(?:新增|增加|又纳入|额外纳入|新纳入)[^。\\n|，,；;]{0,20}${count}`, 'i').test(bare)) {
    return true
  }
  if (new RegExp(`(?:后来|随后|后续|其后).{0,8}(?:又有|另有|还有|有)\\s*${count}`, 'i').test(bare)) return true
  if (new RegExp(`(?:又有|另有|新发表|又发表)\\s*${count}`, 'i').test(bare)) return true
  return /\d+\s*(?:additional|further|more|new)\s+(?:randomized(?:\s+controlled)?\s+trials?|rcts?)\b/i.test(bare)
}

function isAfterNewTrialsClaim(line) {
  const bare = stripCites(line)
  if (/(?:加入|加上|并入|纳入)[^。\n|，,；;]{0,8}(?:这些|若干|多项|一批|新的|新)[^。\n|，,；;]{0,6}试验/.test(bare)) {
    return true
  }
  if (/(?:后续|随后|其后|后来).{0,8}(?:加入|加上|并入|纳入)[^。\n|，,；;]{0,30}试验/.test(bare)) return true
  if (/(?:加入|加上|并入|纳入)[^。\n|，,；;]{0,30}(?:大型试验|大型随机)/.test(bare)) return true
  if (/(?:纳入|加入|并入)[^。\n|，,；;]{0,24}(?:VITAL|大型研究|这些大型)/i.test(bare)) return true
  if (isLaterAddedLargeTrials(bare)) return true
  if (isConclusionChangedAfterTrials(bare)) return true
  return /(?:after|following)\s+(?:these|those|the)\s+(?:new\s+)?(?:trials?|studies|rcts?)/i.test(bare)
}

function isConclusionChangedAfterTrials(line) {
  const bare = stripCites(line)
  if (/(?:随着|在)[^。\n|，,；;]{0,40}(?:VITAL|大型随机试验|大型试验|大型研究)[^。\n|，,；;]{0,16}加入/i.test(bare)) return true
  if (/大型(?:随机)?试验加入/.test(bare) && /结论/.test(bare)) return true
  if (/结论已经改变|结论已改变|结论发生了改变/.test(bare)) return true
  return /(?:全因|总)死亡获益不再成立|获益不再成立/.test(bare)
}

function isLaterAddedLargeTrials(line) {
  const bare = stripCites(line)
  return /(?:后来|随后|后续|其后|然后).{0,12}(?:新增|增加|加入|纳入)[^。\n|，,；;]{0,24}(?:多项|若干|一批|一些|大型)?[^。\n|，,；;]{0,16}(?:大型)?(?:随机对照试验|随机试验|临床试验)/.test(bare)
    || /新增多项[^。\n|，,；;]{0,16}(?:大型)?(?:随机对照试验|随机试验|试验)/.test(bare)
    || /多项大型(?:随机对照试验|随机试验|试验)(?:后|之后)/.test(bare)
}

function isWeakenedConclusion(line) {
  const bare = stripCites(line)
  return /结论[^。\n|，,；;]{0,12}削弱|被明显削弱|明显削弱/.test(bare)
}

function isUpdatedMetaResultClaim(line) {
  const bare = stripCites(line)
  if (!bare) return false
  if (/更新后[^。\n|，,；;]{0,40}(?:不再具有统计学意义|不再有统计学意义|不再有统计学显著|不再具有统计学显著|失去统计学意义|没有统计学意义|不再显著|统计学显著获益|死亡率|死亡风险)/.test(bare)) {
    return true
  }
  if (/大型更新后/.test(bare) && /不再|显著|获益|死亡率|死亡/.test(bare)) return true
  return /updated\s+analysis[^.\n|]{0,60}(?:mortality|no longer|not statistically)/i.test(bare)
}

function isPostYearLargeSampleUpdate(line) {
  const bare = stripCites(line)
  return /(?:19|20)\d{2}\s*年\s*(?:之后|以后)[^。\n|，,；;]{0,24}(?:加入|纳入)[^。\n|，,；;]{0,24}(?:大样本|大型|新的研究|新研究)/.test(bare)
    || /大样本研究改变了[^。\n]{0,16}(?:早年|先前|以前|原有)/.test(bare)
}

function isResidualTailFraming(line) {
  const bare = stripCites(line).replace(/\*\*/g, '')
  return /说清的[^。\n]{0,8}尾巴/.test(bare)
    || /(?:留下|剩下|还留)的[^。\n]{0,6}尾巴/.test(bare)
}

function plainResidualText(line) {
  return stripCites(line).replace(/\*\*/g, '')
}

function isNotCompletelyIneffective(line) {
  return /(?:不等于|不是)[^。\n]{0,6}完全没作用/.test(plainResidualText(line))
}

function isUnequalToCompletelyIneffective(line) {
  return /不等于[^。\n]{0,6}完全没作用/.test(plainResidualText(line))
}

function removeUnequalIneffectiveClause(line) {
  return String(line || '')
    .replace(/\*{0,2}不等于[^。\n]{0,6}完全没作用[”"」』'’]*\*{0,2}/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}

function rewriteIneffectiveResidual(line, ctx) {
  if (/\|/.test(line) || !isUnequalToCompletelyIneffective(line)) return null
  const source = findSynthesisSource(line, ctx)
  if (source) return bind(line, [source], false, ctx.copy)
  const stripped = removeUnequalIneffectiveClause(line)
  if (isUnequalToCompletelyIneffective(stripped)) return null
  const bare = plainResidualText(stripped).trim()
  if (!bare || isLaterSynthesisClaim(stripped) || isNearSynonymResidualClaim(stripped)) return null
  const cited = markerRecords(stripped, ctx.byIndex).filter((record) => (
    !record.rejected && record.title && onTopic(record, ctx.question, true)
  ))
  if (cited.length) return bind(stripped, cited, false, ctx.copy)
  return rewriteSentence(stripped, ctx, true)
}

function isBenefitMagnitudeTooSmall(line) {
  return /获益(?:的)?幅度[^。\n]{0,8}(?:太|过|较|很|偏)?小/.test(stripCites(line).replace(/\*\*/g, ''))
}

function isCancerDeathWeakSignal(line) {
  const bare = stripCites(line).replace(/\*\*/g, '')
  if (!bare || isHistoricalReviewOwnFinding(bare) || isDirectlyNegatedCancerDeathBenefit(bare)) return false
  if (!/弱信号|微弱信号/.test(bare)) return false
  if (!/(?:降低|下降)[^。\n]{0,32}(?:癌症死亡|死于癌症)|(?:癌症死亡|死于癌症)[^。\n]{0,32}(?:降低|下降)/.test(bare)) return false
  return /(?:癌症死亡|死于癌症)[^。\n]{0,32}弱信号|弱信号[^。\n]{0,32}(?:癌症死亡|死于癌症|降低|下降)/.test(bare)
}

function isResidualSignalResidue(line) {
  const bare = stripCites(line).replace(/\*\*/g, '')
  return /(?:这个|该|这一)信号/.test(bare) && /不足以/.test(bare)
}

function isResidualNearSynonymFragment(line) {
  const bare = stripCites(line)
  if (!bare) return false
  return isResidualTailFraming(bare)
    || isNotCompletelyIneffective(bare)
    || isBenefitMagnitudeTooSmall(bare)
    || isCancerDeathWeakSignal(bare)
    || isResidualSignalResidue(bare)
}

function isNearSynonymResidualClaim(line) {
  const bare = stripCites(line)
  if (!bare || isHistoricalReviewOwnFinding(bare) || isDirectlyNegatedCancerDeathBenefit(bare)) return false
  return isResidualNearSynonymFragment(bare)
}

function isLeftoverUpdateSignal(line) {
  const bare = stripCites(line)
  if (/留着的口子/.test(bare)) return true
  if (!isHistoricalReviewOwnFinding(bare) && (isResidualTailFraming(bare) || isResidualSignalResidue(bare))) return true
  return /(?:目前|唯一)?(?:还保留|还留下)的(?:一点|一个)?信号/.test(bare)
    && /降低|下降|死亡|癌症|获益|风险/.test(bare)
}

function isUpdateEvidenceWeakened(line) {
  return /更新后[^。\n|，,；;]{0,16}证据(?:减弱|变弱|不足|下降)/.test(stripCites(line))
}

function isHistoricalReviewOwnFinding(line) {
  const bare = stripCites(line)
  if (/更新后|纳入[^。\n]{0,24}(?:VITAL|大型)|还留下的|还保留的|还留着的/i.test(bare)) return false
  return /(?:早期|(?:19|20)\d{2}\s*年).{0,24}(?:Cochrane|荟萃|系统评价|系统综述)/i.test(bare)
    || /(?:Cochrane|荟萃分析|系统评价)曾提示/i.test(bare)
}

function isDirectlyNegatedCancerDeathBenefit(line) {
  const bare = stripCites(line)
  if (!/癌症死亡|死于癌症/.test(bare)) return false
  return /(?:没有|未能|并不能|不能|不支持|并未|未显示|未发现|未见|无显著|没有看到)[^。\n|，,；;]{0,16}(?:小幅)?(?:降低|下降)/.test(bare)
}

function isSmallCancerDeathBenefit(line) {
  const bare = stripCites(line)
  if (isHistoricalReviewOwnFinding(bare) || isDirectlyNegatedCancerDeathBenefit(bare)) return false
  return /维生素\s*D\s*[3₃][^。\n]{0,40}(?:似乎|可能)[^。\n]{0,24}降低(?:死于癌症|癌症死亡)/.test(bare)
    && /效果很小|效果较小|效应(?:很|较)?小(?!于)|很小|小幅/.test(bare)
}

function isAfterTrialsSignificanceLoss(line) {
  const bare = stripCites(line)
  if (!isAfterNewTrialsClaim(bare)) return false
  return /不再有统计学意义|不再具有统计学意义|不再显著|死亡率下降|死亡风险下降|总死亡率/.test(bare)
}

function isResidualWeakBenefit(line) {
  const bare = stripCites(line)
  if (!bare || isHistoricalReviewOwnFinding(bare) || isDirectlyNegatedCancerDeathBenefit(bare)) return false
  const small = /小幅下降|小幅降低|效果很小|效果较小|幅度很小/.test(bare)
  const weak = /证据还不够硬|证据不够硬|还不够硬|证据不够坚实|证据不足/.test(bare)
  if (small && weak) return true
  return /癌症死亡|死于癌症/.test(bare)
    && /小幅下降|小幅降低|效果很小|效果较小|效应(?:很|较)?小(?!于)|幅度很小/.test(bare)
    && /下降|降低/.test(bare)
}

function isResidualSmallSignal(line) {
  const bare = stripCites(line)
  if (!bare || isHistoricalReviewOwnFinding(bare)) return false
  if (/留着的口子/.test(bare)) return true
  if (isResidualNearSynonymFragment(bare)) return true
  if (/很小的(?:获益|下降|受益|好处)?信号/.test(bare)) return true
  if (/不足以改变总体结论/.test(bare) && /信号|获益|下降|癌症/.test(bare)) return true
  if (/效应量有限/.test(bare) && /信号|下降|获益/.test(bare)) return true
  return /更新方向/.test(bare) && /信号|下降|获益|癌症死亡/.test(bare)
}

function isUpdateSectionHeading(line) {
  const bare = stripCites(String(line || '')).replace(/^#{1,6}\s*/, '').replace(/\*\*/g, '').trim()
  if (!bare || bare.length > 40 || /[。！？]/.test(bare)) return false
  return /变化|更新轨迹|更新后/.test(bare)
}

function isHeadingScopedLaterClause(line) {
  const bare = stripCites(line)
  if (!bare) return false
  if (isHistoricalReviewOwnFinding(bare) && !/(?:后来|随后|后续|新增)/.test(bare)) return false
  return /(?:后来|随后|后续|新增|多项)/.test(bare) && /试验/.test(bare)
}

function isFollowupMetaLabel(line) {
  const bare = stripCites(line)
  return /(?:后续|后来|随后|其后)(?:的)?更新(?:的)?(?:荟萃分析|汇总分析|荟萃|汇总|系统评价|系统综述)/.test(bare)
    || /(?:后续|后来|随后|其后)(?:的)?(?:荟萃分析|汇总分析)/.test(bare)
    || /更新荟萃分析|更新汇总分析|更新后的(?:荟萃分析|汇总分析|荟萃)/.test(bare)
}

function tableCells(line) {
  const trimmed = String(line || '').trim().replace(/｜/g, '|')
  if (!trimmed.startsWith('|')) return null
  return trimmed.replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim())
}

function cellHasUpdatedMetaLanguage(cell) {
  const bare = stripCites(cell)
  if (!bare) return false
  if (isAfterNewTrialsClaim(bare) || isAddedTrialsClaim(bare)) return true
  if (/更新后的\s*(?:荟萃分析|汇总分析|系统评价|系统综述|荟萃|汇总)|更新分析|更新后的分析|大型更新后|更新后/.test(bare)) return true
  if (isFollowupMetaLabel(bare)) return true
  if (/更新方向/.test(bare) || isResidualSmallSignal(bare)) return true
  if (isUpdatedMetaResultClaim(bare)) return true
  if (new RegExp(`(?:${LATER_SYNTHESIS})[^。\\n]{0,32}(?:${SYNTHESIS_NOUN})`, 'i').test(bare)) return true
  return new RegExp(`(?:${SYNTHESIS_NOUN})[^。\\n]{0,24}(?:${LATER_SYNTHESIS})`, 'i').test(bare)
}

function cellHasSynthesisFinding(cell) {
  const bare = stripCites(cell)
  if (!bare || /不转述|未检索到|本节未附|没有可核对|不点名|不写出具体用量/.test(bare)) return false
  if (/不再具有统计学意义|不再有统计学意义|不再有统计学显著|不再具有统计学显著|失去统计学意义|没有统计学意义|不再显著|统计学显著获益|no longer statistically significant|no longer significant|not statistically significant/i.test(bare)) {
    return true
  }
  if (isWeakenedConclusion(bare)) return true
  if (/很小获益|获益很小|小幅获益|只有很小/.test(bare)) return true
  if (/(?:总|全因|癌症)死亡率/.test(bare) && /下降|降低|不再|显著|获益|很小/.test(bare)) return true
  if (isLimitLine(bare) && !/下降|降低|升高|增加|减少|改善|不再|显著|统计学意义|信号|mortality|signal|reduc/i.test(bare)) {
    return false
  }
  return /下降|降低|升高|增加|减少|改善|不再|显著|统计学意义|信号|mortality|signal|reduc/i.test(bare)
}

/**
 * 表格一行是一条主张。后来/更新分析可以写在一列，死亡率或统计学意义写在另一列。
 * 句子级正则不跨竖线，所以这里按单元格配对，而不是在整行上做一次带竖线的间隙匹配。
 */
function isSplitLaterSynthesisRow(line) {
  const cells = tableCells(line)
  if (!cells || cells.length < 2) return false
  const usable = []
  for (let index = 0; index < cells.length; index += 1) {
    const text = cells[index]
    if (!text || /^:?-{3,}:?$/.test(text) || !stripCites(text).trim()) continue
    usable.push({ text, index })
  }
  if (usable.length < 2) return false
  const meta = usable.filter((cell) => cellHasUpdatedMetaLanguage(cell.text))
  const finding = usable.filter((cell) => cellHasSynthesisFinding(cell.text))
  if (!meta.length || !finding.length) return false
  return finding.some((cell) => meta.some((other) => other.index !== cell.index))
}

function isNamedTrialOwnEndpoint(line) {
  const bare = stripCites(line)
  if (!lineNamesDHealth(bare) && !lineNamesNejm(bare)) return false
  if (/综述|荟萃|meta-?\s*analysis|systematic\s+review|结论已经改变|结论已改变|更新后|更新方向/i.test(bare)) return false
  if (isConclusionChangedAfterTrials(bare) || isResidualSmallSignal(bare) || isResidualWeakBenefit(bare)) return false
  if (isSmallCancerDeathBenefit(bare) || isLeftoverUpdateSignal(bare)) return false
  if (isLaterAddedLargeTrials(bare) || isAfterNewTrialsClaim(bare) || isAddedTrialsClaim(bare)) return false
  return /终点|心血管|癌症|事件|死亡|下降|降低|未观察|没有看到/.test(bare)
}

function isLaterSynthesisClaim(line) {
  const bare = stripCites(line)
  if (isNamedTrialOwnEndpoint(bare)) return false
  return new RegExp(LATER_SYNTHESIS, 'i').test(bare)
    || isAddedTrialsClaim(bare)
    || isAfterNewTrialsClaim(bare)
    || isUpdatedMetaResultClaim(bare)
    || isPostYearLargeSampleUpdate(bare)
    || isLeftoverUpdateSignal(bare)
    || isFollowupMetaLabel(bare)
    || isUpdateEvidenceWeakened(bare)
    || isAfterTrialsSignificanceLoss(bare)
    || isSmallCancerDeathBenefit(bare)
    || isLaterAddedLargeTrials(bare)
    || isResidualWeakBenefit(bare)
    || isResidualSmallSignal(bare)
    || isConclusionChangedAfterTrials(bare)
    || isSplitLaterSynthesisRow(line)
}

function isSynthesisClaim(line) {
  const bare = stripCites(line)
  if (!bare || /不转述|未检索到|本节未附|没有可核对|不点名|不写出具体用量/.test(bare)) return false
  if (new RegExp(`(?:没有|尚无|缺乏|不是|并非)[^。\\n]{0,8}(?:系统综述|系统评价|荟萃分析|元分析|综述)|no\\s+(?:systematic\\s+review|meta-?analysis)|not\\s+a\\s+(?:systematic\\s+review|meta-?analysis)`, 'i').test(bare)) {
    return false
  }
  if (isSplitLaterSynthesisRow(line) || isUpdatedMetaResultClaim(bare)) return true
  if (isPostYearLargeSampleUpdate(bare) || isLeftoverUpdateSignal(bare)) return true
  if (isFollowupMetaLabel(bare) && /下降|降低|不再有统计|很小获益|获益很小|总死亡率|全因死亡率|癌症死亡/.test(bare)) return true
  if (isUpdateEvidenceWeakened(bare) || isAfterTrialsSignificanceLoss(bare) || isSmallCancerDeathBenefit(bare)) return true
  if (isLaterAddedLargeTrials(bare) || isResidualWeakBenefit(bare)) return true
  if (isResidualSmallSignal(bare) || isConclusionChangedAfterTrials(bare)) return true
  if (/cochrane/i.test(bare) && /曾提示|曾报告/.test(bare) && !isConclusionChangedAfterTrials(bare) && !isLaterAddedLargeTrials(bare) && !isAfterNewTrialsClaim(bare)) return true
  if (isAfterNewTrialsClaim(bare) && isWeakenedConclusion(bare)) return true
  const nounThenResult = new RegExp(`(?:${SYNTHESIS_NOUN})[^。\\n|，,；;]{0,24}(?:${SYNTHESIS_RESULT})`, 'i')
  const laterThenResult = new RegExp(`(?:${LATER_SYNTHESIS})[^。\\n|，,；;]{0,24}(?:${SYNTHESIS_NOUN}|reviews?)[^。\\n|，,；;]{0,32}(?:${SYNTHESIS_RESULT}|信号|下降|降低|升高|增加|减少|改善|signal|reduc|increas)`, 'i')
  return nounThenResult.test(bare) || laterThenResult.test(bare) || isAddedTrialsClaim(bare)
}

function recordYear(record) {
  const found = String(record?.pubdate || record?.year || '').match(/(?:19|20)\d{2}/)
  return found ? Number(found[0]) : 0
}

function claimedSynthesisYear(line) {
  const match = line.match(/(?:((?:19|20)\d{2})\s*年?[^。\n]{0,16}(?:荟萃|综述|meta-?analysis|systematic\s+review))|(?:(?:荟萃分析|系统综述|系统评价|meta-?analysis|systematic\s+review)[^。\n]{0,16}((?:19|20)\d{2}))/i)
  if (!match) return 0
  return Number(match[1] || match[2])
}

function timelineYears(text) {
  const years = []
  const re = /((?:19|20)\d{2})\s*(?:年\s*)?(?:[)）]\s*)?(?:前后|之后|以后|以来|后(?!来))/g
  for (const match of String(text || '').matchAll(re)) years.push(Number(match[1]))
  return years
}

function laterAnchorYear(line, ctx) {
  const years = []
  const pushYear = (record) => {
    const year = recordYear(record)
    if (year) years.push(year)
  }
  const pushPrimaryYears = (text) => {
    for (const record of markerRecords(text, ctx.byIndex)) {
      if (record.evidenceTypeKey !== 'primary') continue
      pushYear(record)
    }
  }
  pushPrimaryYears(line)
  if (ctx.body && ctx.body !== line) pushPrimaryYears(ctx.body)
  years.push(...timelineYears(line))
  if (ctx.body && ctx.body !== line) years.push(...timelineYears(ctx.body))
  const answer = ctx.body || line
  for (const primary of ctx.checkedPrimaries || []) {
    if (typeof primary.when !== 'function' || !primary.when(ctx.question || '', answer)) continue
    const pmid = String(primary.pmid || '')
    const record = (ctx.pool || []).find((item) => (
      item.pmid === pmid && !item.rejected && item.evidenceTypeKey === 'primary'
    ))
    if (record) pushYear(record)
  }
  return years.length ? Math.max(...years) : 0
}

function synthesisEligible(record, line, question, cited) {
  if (!record || record.rejected || !record.title || record.evidenceTypeKey !== 'review') return false
  if (!speciesOk(record, line)) return false
  const rel = relevance(record, question)
  if (rel === 'no') return false
  if (rel === 'unknown' && !cited) return false
  return true
}

function recordBlob(record) {
  return `${record?.title || ''} ${typeText(record)} ${record?.journal || ''}`
}

function claimWantsMeta(line) {
  return /荟萃|元分析|meta-?\s*分析|meta-?\s*analysis|pooled\s+analysis/i.test(line)
}

function recordIsMeta(record) {
  return /荟萃|元分析|meta-?\s*分析|meta-?\s*analysis|pooled\s+analysis/i.test(recordBlob(record))
}

function claimWantsSystematic(line) {
  return /系统综述|系统评价|systematic\s+review/i.test(line)
}

function claimWantsUpdatedAnalysis(line, ctx) {
  const bare = stripCites(line)
  return /更新分析|更新荟萃|更新后的(?:荟萃|汇总|系统)?分析|大型更新后|updated\s+analysis|updated\s+meta/i.test(bare)
    || isAfterNewTrialsClaim(bare)
    || isAddedTrialsClaim(bare)
    || isPostYearLargeSampleUpdate(bare)
    || isLeftoverUpdateSignal(bare)
    || isFollowupMetaLabel(bare)
    || isUpdateEvidenceWeakened(bare)
    || isAfterTrialsSignificanceLoss(bare)
    || isSmallCancerDeathBenefit(bare)
    || isLaterAddedLargeTrials(bare)
    || isResidualWeakBenefit(bare)
    || isResidualSmallSignal(bare)
    || isConclusionChangedAfterTrials(bare)
    || (Boolean(ctx?.updateSection) && isHeadingScopedLaterClause(bare))
}

function recordIsCochrane(record) {
  if (record?.kind === 'cochrane') return true
  return /cochrane/i.test(`${record?.title || ''} ${record?.journal || ''} ${record?.publicationTypes || ''}`)
}

function recordIsSystematic(record) {
  if (record?.kind === 'cochrane') return true
  return /系统综述|系统评价|systematic\s+review|cochrane database/i.test(recordBlob(record)) || recordIsMeta(record)
}

function findSynthesisSource(line, ctx) {
  const cited = markerRecords(line, ctx.byIndex)
  const citedKeys = new Set(cited.map((record) => record.key))
  let list = ctx.pool.filter((record) => synthesisEligible(record, line, ctx.question, citedKeys.has(record.key)))
  if (claimWantsMeta(line)) list = list.filter(recordIsMeta)
  else if (claimWantsSystematic(line) || claimWantsUpdatedAnalysis(line, ctx)) list = list.filter(recordIsSystematic)
  if (/cochrane/i.test(stripCites(line)) && !isLaterSynthesisClaim(line)) {
    list = list.filter(recordIsCochrane)
    if (!list.length) return null
  }
  const names = namedStudies(line)
  if (names.length) {
    const named = list.filter((record) => names.some((name) => titleHasName(record, name)))
    if (!named.length) return null
    list = named
  }
  const claimedYear = claimedSynthesisYear(line)
  const laterClaim = isLaterSynthesisClaim(line)
  if (claimedYear && !laterClaim) {
    const exact = list.filter((record) => recordYear(record) === claimedYear)
    if (exact.length) list = exact
    else if (list.some((record) => recordYear(record))) return null
  } else if (laterClaim) {
    const floor = laterAnchorYear(line, ctx)
    if (!floor) return null
    list = list.filter((record) => recordYear(record) >= floor)
  }
  if (!list.length) return null
  const citedReview = list.find((record) => citedKeys.has(record.key))
  if (citedReview) return citedReview
  list.sort((a, b) => recordYear(b) - recordYear(a))
  return list[0]
}

function bindOrRewriteSynthesis(line, ctx) {
  const match = findSynthesisSource(line, ctx)
  if (match) return bind(line, [match], false, ctx.copy)
  if (isNearSynonymResidualClaim(line)) return ctx.copy.synthesis
  const tail = limitTail(stripCites(line))
  if (!tail || ctx.copy.synthesis.includes(tail)) return ctx.copy.synthesis
  return `${ctx.copy.synthesis}${/^[但而]/.test(tail) ? '' : '，'}${tail}`
}

function stripCites(line) {
  return line.replace(CITE_RE, '').replace(CITE_TOKEN_RE, '').replace(/\s{2,}/g, ' ').trim()
}

function isSynthesisResultTail(part) {
  const bare = stripCites(part)
  if (!bare || isSynthesisClaim(part)) return false
  if (isWeakenedConclusion(bare)) return true
  if (isLimitLine(bare) && !/下降|降低|升高|增加|减少|改善|不再|显著|统计学意义|削弱/.test(bare)) return false
  return /下降|降低|升高|增加|减少|改善|不再|显著|统计学意义|信号|削弱|mortality|signal|reduc/i.test(bare)
}

function rewriteMixedClauses(line, ctx) {
  const parts = line.split(/([，；;]|,(?!\d))/)
  if (parts.length < 3) return null
  const items = []
  for (let i = 0; i < parts.length; i += 2) {
    items.push({ sep: i === 0 ? '' : parts[i - 1], text: parts[i] || '' })
  }
  const units = []
  for (const item of items) {
    const prev = units[units.length - 1]
    if (prev && prev.later && item.text.trim() && isSynthesisResultTail(item.text)) {
      prev.items.push(item)
      continue
    }
    if (prev && (prev.later || prev.synthesis) && /^(?:但|不过|然而)?(?:效果|效应|幅度)(?:很|较)?小/.test(stripCites(item.text))) {
      prev.items.push(item)
      continue
    }
    if (prev && prev.later && /不足以改变|效应量有限|证据还不够|结论已经改变|结论已改变|获益不再成立/.test(stripCites(item.text))) {
      prev.items.push(item)
      continue
    }
    if (prev && prev.later && /不能等同|不能直接等同/.test(stripCites(item.text))) {
      const prevText = prev.items.map((entry) => entry.text).join('')
      if (/留着的口子/.test(stripCites(prevText)) || isSmallCancerDeathBenefit(prevText) || isResidualWeakBenefit(prevText) || isResidualSmallSignal(prevText)) {
        prev.items.push(item)
        continue
      }
    }
    if (prev && (prev.later || prev.synthesis) && isResidualNearSynonymFragment(item.text)) {
      prev.items.push(item)
      continue
    }
    if (prev && prev.later && !prev.synthesis && item.text.trim() && isSynthesisClaim(item.text)) {
      prev.items.push(item)
      prev.synthesis = true
      continue
    }
    const scoped = Boolean(ctx.updateSection) && isHeadingScopedLaterClause(item.text)
    units.push({
      later: isLaterSynthesisClaim(item.text) || scoped,
      synthesis: isSynthesisClaim(item.text) || scoped,
      items: [item],
    })
  }
  const meaningful = units.filter((unit) => unit.items.some((item) => item.text.trim()))
  const hasSynthesis = meaningful.some((unit) => unit.synthesis || unit.later)
  const hasOther = meaningful.some((unit) => !unit.synthesis && !unit.later)
  const hasEarlyReview = meaningful.some((unit) => unit.synthesis && !unit.later)
  const hasLater = meaningful.some((unit) => unit.later)
  if (meaningful.length < 2 || !hasSynthesis) return null
  if (!hasOther && !(hasEarlyReview && hasLater)) return null
  let out = ''
  for (let i = 0; i < units.length; i += 1) {
    const unit = units[i]
    const text = unit.items.map((item, index) => `${index === 0 ? '' : item.sep}${item.text}`).join('')
    const clause = (unit.synthesis || unit.later)
      ? bindOrRewriteSynthesis(text, ctx)
      : rewriteSentence(text, ctx, true)
    out += `${unit.items[0].sep}${clause}`
  }
  return out
}

function rewriteSentence(sentence, ctx, nested = false, handled = false) {
  let line = sentence.trim()
  if (!line) return sentence
  if (!handled && /更新后的证据方向/.test(line)) {
    const stripped = stripTrialUpdateLabel(line)
    if (stripped !== line) return rewriteSentence(stripped, ctx, nested, false)
  }
  if (!handled && fishOilResultClaim(line)) {
    const rewritten = rewriteFishOilResult(line, ctx, nested)
    if (rewritten != null) return rewritten
  }
  if (!/\|/.test(line)) {
    const ineffective = rewriteIneffectiveResidual(line, ctx)
    if (ineffective != null) return ineffective
    if (isNearSynonymResidualClaim(line)) return bindOrRewriteSynthesis(line, ctx)
  }
  if (!nested && !/\|/.test(line)) {
    const mixed = rewriteMixedClauses(line, ctx)
    if (mixed != null) return mixed
    if (isSynthesisClaim(line) && /\.\s+[A-Z]/.test(line)) {
      const bits = line.split(/(\.\s+(?=[A-Z]))/)
      if (bits.length > 1) {
        let out = ''
        for (let i = 0; i < bits.length; i += 2) {
          out += rewriteSentence(bits[i] || '', ctx, true) + (bits[i + 1] || '')
        }
        return out
      }
    }
  }
  if (isSynthesisClaim(line)) return bindOrRewriteSynthesis(line, ctx)
  const special = rewriteSpecial(line, ctx.pool, ctx.copy, ctx.question)
  if (special != null) return special
  const covered = coverReportedEndpoints(line, ctx)
  if (covered != null) return covered
  if (CLOCK_NAME_RE.test(line)) return stripCites(line)
  const cited = markerRecords(line, ctx.byIndex).filter((record) => !record.rejected && record.title)
  if (isStrongClaim(line)) {
    const bound = bindStrongClaim(line, cited, ctx)
    if (bound) return bound
    return softenStrong(line, ctx.copy)
  }
  if (!needsPrimary(line) && (/随机对照|不能预防|大型试验/.test(line) || lineNamesDHealth(line) || lineNamesNejm(line))) {
    const primary = findPrimary(line, ctx.pool, ctx.question)
    if (primary) return bind(line, [primary], false, ctx.copy)
    return stripCites(line)
  }
  if (needsPrimary(line)) {
    const primary = findPrimary(line, ctx.pool, ctx.question)
    if (!primary) return ctx.copy.unsourced
    return bind(line, [primary], false, ctx.copy)
  }
  const kept = []
  let secondary = false
  for (const record of cited) {
    if (!onTopic(record, ctx.question, true)) continue
    if (!isJournal(record)) {
      kept.push(record)
      if (/抑制|风险|出血|延长|观察到|试验|剂量|通路|激活/.test(line) || isFindingClause(line)) secondary = true
      continue
    }
    kept.push(record)
  }
  if (!kept.length) {
    const bare = stripCites(line)
    if (healthyAdultVitaminDSupplementQuestion(ctx.question) && diabetesIncidenceFocus(bare)) {
      return ctx.copy.literature
    }
    if (isUnsourcedFinding(bare)) {
      const tail = limitTail(bare)
      if (!tail || ctx.copy.literature.includes(tail)) return ctx.copy.literature
      return `${ctx.copy.literature}${/^[但而]/.test(tail) ? '' : '，'}${tail}`
    }
    return bare
  }
  return bind(line, kept, secondary, ctx.copy)
}

function citeMarks(line) {
  return (String(line || '').match(/\[(?:来源|source|源|P)\s*\d+\]/gi) || []).join('')
}

function isSectionLabel(line) {
  const raw = String(line || '').trim()
  if (!raw || /^\s*\|/.test(raw)) return false
  if (/^#{1,6}\s+\S/.test(raw)) return citeMarks(raw).length > 0
  const bare = stripCites(raw).replace(/\*\*/g, '').trim()
  if (!bare || /[。！？!?]/.test(bare) || bare.length > 48) return false
  if (/^[-*]\s+/.test(bare)) return false
  return citeMarks(raw).length > 0 && /结论|证据|试验|结果|限度/.test(bare)
}

function rewriteBody(body, ctx) {
  let sectionCites = ''
  let updateSection = false
  return String(body || '').split('\n').map((line) => {
    if (/^\s*#{1,6}\s+\S/.test(line)) {
      sectionCites = citeMarks(line)
      updateSection = isUpdateSectionHeading(line)
    } else if (isSectionLabel(line) && !/[，,。]/.test(stripCites(line))) {
      sectionCites = citeMarks(line)
      updateSection = isUpdateSectionHeading(line)
    }
    ctx.updateSection = updateSection
    if (/^\s*\|/.test(line) && !citeMarks(line) && sectionCites && isSplitLaterSynthesisRow(line)) {
      return rewriteLine(`${line} ${sectionCites}`, ctx)
    }
    return rewriteLine(line, ctx)
  }).join('\n')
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
    const replaced = next !== sentence
    if (delimiter === '。' && next.endsWith('。')) next = next.slice(0, -1)
    out += next + delimiter
    if (replaced && delimiter === '。' && /^\s*\*{1,2}\s*$/.test(parts[i + 2] || '')) parts[i + 2] = ''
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

function stripDanglingCites(body, count) {
  let next = String(body || '').replace(CITE_RE, (raw, n) => {
    const i = Number(n)
    return i >= 1 && i <= count ? raw : ''
  })
  next = next.replace(/(?<!\[)(?:来源|source)\s*(\d+)/gi, (raw, n) => {
    const i = Number(n)
    return i >= 1 && i <= count ? raw : ''
  })
  return next.replace(/[ \t]{2,}/g, ' ').replace(/ +([。，])/g, '$1').replace(/\(\s*\)|（\s*）/g, '').trim()
}

function applyEmptyNotice(body, copy) {
  const notice = copy.emptyNotice
  const core = notice.replace(/[。.]/g, '')
  if (!body || body.includes(core)) return body
  if (!/(?:不转述|没有可核对|未检索到|不点名|不写出具体用量|文献|研究显示|研究表明|临床试验|动物实验|队列研究|系统综述|试点|原始论文|primary paper|literature finding|no citable)/i.test(body)) {
    return body
  }
  return `${body.trim()}\n\n${notice}`.trim()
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
    const existing = pool.find((record) => record.pmid && record.pmid === String(primary.pmid))
    if (existing) {
      if (!recordYear(existing) && primary.pubdate) existing.pubdate = String(primary.pubdate)
      continue
    }
    pool.push(normalizeCandidate({ ...primary, kind: 'pubmed', fromCatalog: true }, 0, lang, rejected))
    pool[pool.length - 1].fromCatalog = true
  }
  const ctx = { pool, byIndex, copy, question, body: stripped, checkedPrimaries }
  const rewritten = rewriteBody(stripped, ctx)
  const withClocks = redactClockCatalog(rewritten, pool, copy)
  const referenceRecords = collectReferences(withClocks, pool)
  let bodyOut = stripDanglingCites(renumber(withClocks, referenceRecords), referenceRecords.length)
  if (!referenceRecords.length) bodyOut = applyEmptyNotice(bodyOut, copy)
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

const TYPE_FIELDS = [
  'publicationType',
  'publication_types',
  'pubtype',
  'pubType',
  'pubtypes',
  'pub_type',
  'articleType',
  'articleTypes',
  'pubTypeList',
  'evidenceTypeKey',
]

function applyLookedUpTypes(candidates, records) {
  return candidates.map((item) => {
    const pmid = extractPmid(item)
    const row = pmid ? records.get(pmid) : null
    if (!row || row.exists !== true) return item
    const next = { ...item }
    if (row.pubdate && !next.pubdate && !next.year) next.pubdate = row.pubdate
    if (!row.publicationTypes?.length) return next
    next.publicationTypes = row.publicationTypes
    for (const key of TYPE_FIELDS) delete next[key]
    return next
  })
}

/**
 * 网站咨询和连接器共用：能连上 PubMed 时先补出版类型，再审计。
 * 连不上时不删已经能审计的条目，也不编造 PMID。
 */
export async function auditConsultAnswerResolved(input = {}, fetchImpl = fetch) {
  const list = Array.isArray(input.candidates) ? input.candidates : candidatesFromMeta(input.candidates)
  const pmids = []
  for (const item of list) {
    const id = extractPmid(item)
    if (id && !pmids.includes(id)) pmids.push(id)
  }
  let candidates = list
  const rejectPmids = [...(input.rejectPmids || []).map(String)]
  try {
    const looked = await lookupPmidRecords(pmids, fetchImpl)
    if (looked.reachable) {
      candidates = applyLookedUpTypes(list, looked.records)
      for (const [id, row] of looked.records) {
        if (row.exists === false && !rejectPmids.includes(id)) rejectPmids.push(id)
      }
    }
  } catch {
    candidates = list
  }
  return auditConsultAnswer({ ...input, candidates, rejectPmids })
}

export async function presentProfessionalAnswerResolved(input, fetchImpl = fetch) {
  const audited = await auditConsultAnswerResolved(input, fetchImpl)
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

/**
 * 网站和连接器共用的展示提示。只根据审计后的参考文献条数、正文里是否已经写了空列表说明，
 * 以及检索错误是否非空来选句子。不改写正文，也不把检索错误原文带进提示。
 */
export function professionalConsultNotices({
  references,
  retrievalError = '',
  lang = 'zh',
  body = '',
} = {}) {
  const copy = copyFor(lang)
  const count = Array.isArray(references) ? references.length : 0
  const failed = String(retrievalError ?? '').trim().length > 0
  const core = String(copy.emptyNotice || '').replace(/[。.]/g, '')
  const already = Boolean(core) && String(body || '').includes(core)
  const wantEmpty = count <= 0 && !already
  if (failed && wantEmpty) return { sourcesEmpty: '', sourcesError: copy.retrievalErrorNotice }
  if (failed) return { sourcesEmpty: '', sourcesError: copy.retrievalErrorOnly }
  if (wantEmpty) return { sourcesEmpty: copy.emptyNotice, sourcesError: '' }
  return { sourcesEmpty: '', sourcesError: '' }
}

export function consultNoticeCopy(lang = 'zh') {
  const copy = copyFor(lang)
  return {
    sourcesEmpty: copy.emptyNotice,
    sourcesError: copy.retrievalErrorNotice,
  }
}

export function formatAuditedConsultText(audited, lang = 'zh', options = {}) {
  const copy = copyFor(lang)
  const view = presentKnownUnknown(audited, lang)
  const split = view.unknown.length > 0
  const prose = split ? view.known : String(audited?.body || '').trim()
  const references = Array.isArray(audited?.references) ? audited.references : []
  const related = Array.isArray(audited?.relatedReading) ? audited.relatedReading : []
  const notices = professionalConsultNotices({
    references,
    retrievalError: options?.retrievalError || '',
    lang,
    body: String(audited?.body || ''),
  })
  const lines = []
  if (split && prose) lines.push(copy.knownHeading)
  if (prose) lines.push(prose, '')
  if (notices.sourcesError) lines.push(notices.sourcesError, '')
  if (references.length) {
    lines.push(`${copy.refsHeading}:`)
    for (const item of references) lines.push(formatItem(item))
    lines.push('')
  } else if (notices.sourcesEmpty) {
    lines.push(notices.sourcesEmpty, '')
  }
  if (split) {
    lines.push(copy.unknownHeading)
    for (const item of view.unknown) lines.push(`- ${item}`)
    lines.push('')
  }
  if (related.length) {
    lines.push(`${copy.relatedHeading}:`)
    for (const item of related) lines.push(formatItem(item))
    lines.push('')
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

const REFUSAL_KEYS = [
  'singleDose',
  'dose',
  'percent',
  'itp',
  'whi',
  'everolimus',
  'unsourced',
  'clocksBare',
  'clocksWithOther',
  'named',
  'quantitative',
  'method',
  'literature',
  'synthesis',
]

function refusalCores(copy) {
  return REFUSAL_KEYS
    .map((key) => String(copy?.[key] || '').trim())
    .filter((core) => core.length >= 8)
}

function earliestRefusal(text, cores) {
  let best = null
  for (const core of cores) {
    const at = text.indexOf(core)
    if (at < 0) continue
    if (!best || at < best.at || (at === best.at && core.length > best.core.length)) {
      best = { at, core }
    }
  }
  return best
}

function continuationAfterRefusal(rest) {
  const patterns = [/^([，,][^。\n.]{1,80})([。.]?)/, /^([但而][^。\n.]{1,80})([。.]?)/]
  for (const pattern of patterns) {
    const match = rest.match(pattern)
    if (!match) continue
    const clause = match[1].replace(/^[，,但而]/, '')
    if (isResidualSignalResidue(clause) || isResidualNearSynonymFragment(clause)) continue
    if (!isLimitLine(clause) && !isLimitLine(match[1])) continue
    return match[0]
  }
  return ''
}

function tidyKnown(text) {
  return String(text || '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]*[，,]+[ \t]*/g, '\n')
    .replace(/[，,][ \t]*(?=\n|$)/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function splitAuditedBody(body, copy) {
  const cores = refusalCores(copy)
  const unknown = []
  const seen = new Set()
  let rest = String(body || '')
  while (rest) {
    const found = earliestRefusal(rest, cores)
    if (!found) break
    const after = rest.slice(found.at + found.core.length)
    const extra = continuationAfterRefusal(after)
    const span = `${found.core}${extra}`.replace(/\s+/g, ' ').trim()
    const key = span
    if (key && !seen.has(key)) {
      seen.add(key)
      unknown.push(span)
    }
    rest = `${rest.slice(0, found.at)}${after.slice(extra.length)}`
  }
  return { known: tidyKnown(rest), unknown }
}

/**
 * 专业回答的可读分层。只搬动审计已经写进正文的改写句：
 * 留下来的正文是「已知」，改写句是「未知」。参考文献仍用审计留下的条目。
 * 不另做一轮引用判断，也不把安全拦截改写成「未获批」。
 */
export function presentKnownUnknown(audited, lang = 'zh') {
  const copy = copyFor(lang)
  const split = splitAuditedBody(String(audited?.body || ''), copy)
  return {
    known: split.known,
    unknown: split.unknown,
    knownHeading: copy.knownHeading,
    unknownHeading: copy.unknownHeading,
    references: Array.isArray(audited?.references) ? audited.references : [],
    relatedReading: Array.isArray(audited?.relatedReading) ? audited.relatedReading : [],
  }
}

/**
 * 网站只在专业回答、且这一轮没有被安全策略拦截时使用上面的分层。
 * 没有改写句时返回 null，正文保持审计后的原样。
 */
export function professionalAnswerView(presentation, options = {}) {
  if (!presentation || options.blocked) return null
  const lang = options.lang || 'zh'
  const view = presentKnownUnknown({
    body: presentation.content ?? presentation.body ?? '',
    references: presentation.sources ?? presentation.references ?? [],
    relatedReading: presentation.relatedReading ?? [],
  }, lang)
  if (!view.unknown.length) return null
  return view
}

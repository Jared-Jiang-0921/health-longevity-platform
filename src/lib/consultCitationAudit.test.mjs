import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  CHECKED_PRIMARIES,
  auditConsultAnswer,
  auditConsultAnswerResolved,
  cleanDisplayTitle,
  formatAuditedConsultText,
  textHasMirrorWording,
} from './consultCitationAudit.js'
import { verifyPmids } from './consultCitationVerify.js'
import { stripBibliographySection } from './consultText.js'

const Q1 = 'NMN 能否延缓人类衰老？现有人体证据到哪一步，有没有被批准用于抗衰老？'
const Q2 = '达沙替尼联合檀皮素（D+Q）能否用于健康人抗衰老？人体证据和主要风险是什么？'
const Q3 = '雷帕霉素用于延长健康人寿命的证据如何？小鼠结果能否外推到人？'
const Q4 = '健康成年人补充维生素 D 能否降低心血管疾病或癌症风险？请依据大型试验说明限度。'
const Q5 = '如果表观遗传时钟显示“变年轻了”，是否说明抗衰老干预已经有效？'

function paper(partial) {
  return {
    kind: 'pubmed',
    url: partial.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${partial.pmid}/` : '',
    ...partial,
  }
}

function q1Candidates() {
  return [
    { kind: 'kb', title: '《NMN-唤醒食物-发布》第1页' },
    { kind: 'kb', title: '《长寿：当人类不再衰老》第192页' },
    { kind: 'kb', title: '《长寿  当人类不再衰老 = Lifespan Why We Age--And Why We Dont Have To ([美] 大卫 · 辛克莱 (David A.Sinclair) etc.) (z-library.sk, 1lib.sk, z-lib.sk)》第192页' },
    { kind: 'kb', title: '《长寿：当人类不再衰老（登上《自然》（Nature）封面） (z-library.sk, 1lib.sk, z-lib.sk)》第192页' },
    { kind: 'kb', title: '《抗衰老的真相》第18页' },
    paper({
      pmid: '36482258',
      title: 'The efficacy and safety of β-nicotinamide mononucleotide (NMN) supplementation in healthy middle-aged adults: a randomized, multicenter, double-blind, placebo-controlled study',
    }),
    paper({
      pmid: '37619764',
      title: 'The Safety and Antiaging Effects of Nicotinamide Mononucleotide in Human Clinical Trials: an Update',
    }),
    paper({
      pmid: '35499054',
      title: 'Nicotinamide mononucleotide (NMN) as an anti-aging health product - Promises and safety concerns',
    }),
    paper({ pmid: '99900001', title: 'Nicotinamide mononucleotide and cardiometabolic markers: a narrative overview' }),
  ]
}

const q1Body = `NMN 是 NAD⁺ 的前体，机制上被认为可以通过激活 SIRT1 等通路起作用 [来源1]。动物研究里，给老年小鼠使用 NMN 后，观察到线粒体功能、运动耐力和糖代谢等有改善 [来源2][来源3][来源4]。

更审慎的资料指出，口服延寿功效缺乏充分科学依据 [来源5]。

| 证据 | 报告了什么 | 限度 |
| --- | --- | --- |
| 健康男性单次口服观察 [来源1] | 单次口服 NMN 安全、未见明显有害影响，口服可行 | 只是单次、短期观察 |
| 健康中年成人随机对照试验 [来源6] | 已有随机、双盲、安慰剂对照研究评价安全性 | 终点仍偏短期安全性 |
| 人体临床试验更新综述 [来源7] | 人体安全性与相关效应仍在更新 | 尚不足以形成抗衰老结论 |

目前没有看到 NMN 被主要监管机构批准为抗衰老药物 [来源8]。`

function q2Candidates() {
  return [
    { kind: 'kb', title: '《抗衰老的真相》第19页' },
    { kind: 'kb', title: '《衰老最终目标健康衰老healthyaging-刘德培（中科院）》第35页' },
    { kind: 'kb', title: '《衰老最终目标健康衰老healthyaging-刘德培（中科院）》第36页' },
    { kind: 'kb', title: '《超越百岁：长寿的科学与艺术(1)》第86页' },
    { kind: 'kb', title: '《超越百岁：长寿的科学与艺术》第86页' },
    paper({ pmid: '37068955', title: 'The Alzheimer Disconnectome' }),
    paper({ pmid: '29971425', title: 'Concussion' }),
    paper({ pmid: '36454876', title: 'A randomized controlled trial comparing rehabilitation with isokinetic exercises and Thera-Band strength training in patients with functional ankle instability' }),
  ]
}

const q2Body = `达沙替尼联合槲皮素（D+Q）不能作为健康人的抗衰老用途使用。人体层面缺乏可靠获益证据，安全风险却很清楚，尤其是出血和骨髓抑制 [来源1]。

动物实验中，D+Q 在老龄小鼠里被观察到可以减少衰老细胞丰度、延长健康寿命和最大寿命 [来源2][来源3]。

- 出血风险：达沙替尼会抑制血小板生成 [来源1]。
- 安全窗：资料显示小鼠有效剂量换算到人约 350 mg/日 [来源1]。`

function q3Candidates() {
  return [
    paper({ pmid: '40537150', title: 'Virtual reality for stroke rehabilitation', kind: 'cochrane' }),
    paper({ pmid: '41120189', title: 'Immediate or early skin-to-skin contact for mothers and their healthy newborn infants', kind: 'cochrane' }),
    paper({ pmid: '40832852', title: 'Interventions for preventing falls in older people in care facilities', kind: 'cochrane' }),
    paper({ pmid: '42688282', title: 'Systemic Reprogramming of Cellular Senescence: Coordinated Regulation of Metabolism, Epigenetics, and Proteostasis', kind: 'europepmc' }),
    paper({ pmid: '41656819', title: 'Potential of early diagnosis and targeted therapy for Klotho protein in chronic kidney disease', kind: 'europepmc' }),
    paper({ pmid: '40964112', title: 'The Role of Fasting-Mimicking Diet in Cancer Therapy: Mechanisms, Challenges, and Clinical Prospects', kind: 'europepmc' }),
  ]
}

const q3Body = `对健康人能否延寿这个终点，目前没有足够证据。

有一些小样本人体数据，大多用的是雷帕霉素类似物（依维莫司），观察的是免疫应答和感染率等替代终点 [来源4]。

| 证据层级 | 对象 | 终点 | 方向 |
| --- | --- | --- | --- |
| 小鼠多品系重复实验（如 ITP 类设计） | 健康小鼠 | 中位/最大寿命 | 延长，雄性较一致，雌性与起始年龄相关 |

衰老本身是代谢、表观遗传、蛋白稳态等多条通路协同重编程的过程[来源4]。禁食模拟饮食同样卡在临床转化这一步[来源6]。`

const q4Body = `对没有明确维生素D缺乏的健康成年人，目前大型随机对照试验不支持为了降低心血管事件或癌症风险而常规补充维生素D [来源1][来源4]。

| 试验 | 结果 |
| --- | --- |
| VITAL 试验 | 2.5万余人随机补充维生素D，维生素D不能预防主要心血管事件或癌症，也不能预防过早死亡 [来源2]。 |
| 妇女健康倡议 | 补充钙和维生素D的绝经后女性，心血管风险不增加也不减少 [来源4]。 |

VITAL 里只有约 12.7% 的受试者基线存在维生素D缺乏 [来源2]。
维生素D的人体来源包括日照、食物和补充剂 [来源6][来源7]。`

function q4Candidates() {
  return [
    { kind: 'kb', title: '《预防心脏病 《Braunwald心脏病学》姊妹篇 (z-library.sk, 1lib.sk, z-lib.sk)》' },
    { kind: 'kb', title: '《长寿逆转和延缓衰老的科学饮食(上下册) (【美】迈克尔·格雷格) (z-library.sk, 1lib.sk, z-lib.sk)》第410页' },
    { kind: 'kb', title: '《【医脉通】维生素Ｄ及其类似物临床应用共识》第7页' },
    { kind: 'kb', title: '《预防心脏病 《Braunwald心脏病学》姊妹篇 (z-library.sk, 1lib.sk)》' },
    { kind: 'kb', title: '《预防心脏病 《Braunwald心脏病学》姊妹篇 (z-library.sk, 1lib.sk, z-lib.sk)》' },
    paper({ pmid: '28516265', title: 'The vitamin D deficiency pandemic: Approaches for diagnosis, treatment and prevention' }),
    paper({ pmid: '34658250', title: 'Sources of vitamin D for humans' }),
    paper({ pmid: '35238975', title: 'Vitamin D Metabolites: Analytical Challenges and Clinical Relevance' }),
  ]
}

const q5Body = `表观遗传时钟显示“变年轻”，不能单独说明抗衰老干预已经有效。

| 时钟类型 | 更偏向反映什么 |
| --- | --- |
| Horvath | 多组织通用年龄估计 |
| Hannum | 较多受血细胞组成影响 |
| PhenoAge | 更贴近临床表型和疾病风险 |
| GrimAge | 更贴近全因死亡风险 |

比如 PhenoAge、GrimAge 下降，比单纯 Horvath 时钟年轻几岁，更值得关注。它是替代指标，不是临床终点。`

function blobOf(audited) {
  return `${audited.body}\n${formatAuditedConsultText(audited)}`
}

test('mirror filenames are stripped and duplicate books collapse', () => {
  const cleaned = cleanDisplayTitle('《长寿：当人类不再衰老（z-library.sk, 1lib.sk, z-lib.sk）》第192页')
  assert.equal(textHasMirrorWording(cleaned), false)
  assert.match(cleaned, /当人类不再衰老/)
  const audited = auditConsultAnswer({
    question: 'Lifespan 这本书怎样讨论衰老？',
    body: '有作者认为口服延寿的证据不足 [来源1][来源2][来源3]。',
    candidates: q1Candidates().slice(1, 4),
  })
  const text = blobOf(audited)
  assert.equal(textHasMirrorWording(text), false)
  assert.equal(audited.references.filter((item) => /不再衰老|Lifespan/i.test(item.title)).length, 1)
})

test('Q1 does not hang a single-dose human observation on a knowledge-base book', () => {
  const audited = auditConsultAnswer({ question: Q1, body: q1Body, candidates: q1Candidates() })
  const text = blobOf(audited)
  assert.match(audited.body, /未检索到这项单次人体观察的原始报告/)
  assert.doesNotMatch(audited.body, /单次口服 NMN 安全/)
  const food = audited.references.findIndex((item) => /唤醒食物/.test(item.title))
  if (food >= 0) {
    assert.doesNotMatch(audited.body, new RegExp(`单次[\\s\\S]{0,40}\\[来源${food + 1}\\]`))
    assert.equal(audited.references[food].evidenceType, '科普书')
  }
  assert.ok(audited.references.some((item) => item.pmid === '36482258' && item.evidenceType === '原始研究'))
  assert.equal(textHasMirrorWording(text), false)
  assert.ok(audited.references.filter((item) => /不再衰老|Lifespan/i.test(item.title)).length <= 1)
  assert.equal(audited.references.some((item) => item.pmid === '99900001'), false)
  assert.ok(audited.relatedReading.some((item) => item.pmid === '99900001'))
  assert.equal(audited.relatedReading.some((item) => /Concussion|ankle/i.test(item.title)), false)
})

test('Q2 drops concussion, Alzheimer connectome, and ankle-rehabilitation hits', () => {
  const audited = auditConsultAnswer({ question: Q2, body: q2Body, candidates: q2Candidates() })
  const text = blobOf(audited)
  assert.doesNotMatch(text, /Concussion|Alzheimer Disconnectome|ankle instability|37068955|29971425|36454876/i)
  assert.doesNotMatch(audited.body, /350\s*mg/)
  assert.match(audited.body, /不写出具体用量/)
  assert.doesNotMatch(audited.body, /延长健康寿命和最大寿命/)
  assert.equal(audited.references.filter((item) => /超越百岁/.test(item.title)).length, 0)
})

test('Q3 drops unrelated Cochrane hits and does not name ITP without its primary paper', () => {
  const audited = auditConsultAnswer({ question: Q3, body: q3Body, candidates: q3Candidates() })
  const text = blobOf(audited)
  assert.doesNotMatch(text, /Virtual reality for stroke|skin-to-skin|preventing falls|40537150|41120189|40832852/i)
  assert.doesNotMatch(audited.body, /\bITP\b|Interventions Testing Program/)
  assert.doesNotMatch(audited.body, /依维莫司|everolimus/i)
  assert.equal(audited.references.some((item) => item.pmid === '40537150'), false)
})

test('Q3 keeps ITP in the answer only when a retrieved primary is bound', () => {
  const primary = paper({
    pmid: '90000001',
    title: 'Rapamycin fed late in life extends lifespan in the Interventions Testing Program',
    evidenceTypeKey: 'primary',
  })
  const audited = auditConsultAnswer({
    question: Q3,
    body: q3Body,
    candidates: [...q3Candidates(), primary],
  })
  assert.match(audited.body, /ITP/)
  assert.ok(audited.references.some((item) => item.pmid === '90000001' && item.evidenceType === '原始研究'))
  const text = blobOf(audited)
  assert.doesNotMatch(text, /Virtual reality for stroke|skin-to-skin|preventing falls/i)
})

test('Q4 cites VITAL primary PMID 30415629 instead of a popular book', () => {
  const audited = auditConsultAnswer({ question: Q4, body: q4Body, candidates: q4Candidates() })
  const text = blobOf(audited)
  assert.match(audited.body, /VITAL/)
  assert.ok(audited.references.some((item) => item.pmid === '30415629' && item.evidenceType === '原始研究'))
  assert.match(text, /PMID 30415629/)
  assert.doesNotMatch(audited.body, /12\.7\s*%/)
  assert.doesNotMatch(audited.body, /妇女健康倡议/)
  assert.equal(textHasMirrorWording(text), false)
  assert.equal(audited.references.some((item) => /长寿逆转/.test(item.title)), false)
  const vital = audited.references.find((item) => item.pmid === '30415629')
  const n = audited.references.indexOf(vital) + 1
  assert.match(audited.body, new RegExp(`VITAL[\\s\\S]{0,80}\\[来源${n}\\]`))
})

test('Q4 does not invent a VITAL PMID when that primary is rejected', () => {
  const audited = auditConsultAnswer({
    question: Q4,
    body: q4Body,
    candidates: q4Candidates(),
    rejectPmids: ['30415629'],
  })
  const text = blobOf(audited)
  assert.doesNotMatch(text, /30415629/)
  assert.doesNotMatch(audited.body, /不能预防主要心血管事件或癌症，也不能预防过早死亡/)
  assert.equal(audited.references.some((item) => /长寿逆转/.test(item.title) && item.evidenceType === '原始研究'), false)
  if (/VITAL/i.test(audited.body)) {
    assert.ok(audited.references.some((item) => item.pmid === '30415629'))
  }
})

test('Q5 does not ship clock-name claims with an empty reference list', () => {
  const audited = auditConsultAnswer({ question: Q5, body: q5Body, candidates: [] })
  const named = ['Horvath', 'Hannum', 'PhenoAge', 'GrimAge'].filter((name) => audited.body.includes(name))
  if (named.length) {
    assert.ok(audited.references.length > 0)
    assert.ok(audited.references.every((item) => /clock|epigenetic|methylation|horvath|hannum|phenoage|grimage/i.test(item.title)))
  } else {
    assert.match(audited.body, /本节未附参考文献/)
    assert.match(audited.body, /不能单独说明抗衰老干预已经有效/)
  }
})

test('Q5 keeps clock names when a retrieved methods paper is bound', () => {
  const audited = auditConsultAnswer({
    question: Q5,
    body: q5Body,
    candidates: [paper({
      pmid: '11112222',
      title: 'Horvath DNA methylation clock for human tissues',
      evidenceTypeKey: 'primary',
    })],
  })
  assert.match(audited.body, /Horvath/)
  assert.ok(audited.references.some((item) => item.pmid === '11112222'))
  assert.equal(audited.references.some((item) => /Hannum|PhenoAge|GrimAge/.test(item.title)), false)
  assert.doesNotMatch(audited.body, /PhenoAge|GrimAge/)
})

test('checked primaries do not invent an ITP or everolimus PMID', () => {
  const blob = JSON.stringify(CHECKED_PRIMARIES)
  assert.doesNotMatch(blob, /ITP|everolimus|依维莫司|Interventions Testing/i)
  assert.ok(CHECKED_PRIMARIES.some((item) => item.pmid === '30415629'))
})

test('evidence types are one of the five visible labels', () => {
  const audited = auditConsultAnswer({ question: Q4, body: q4Body, candidates: q4Candidates() })
  const allowed = new Set(['原始研究', '系统综述', '监管文件', '教科书/讲义', '科普书'])
  for (const item of [...audited.references, ...audited.relatedReading]) {
    assert.ok(allowed.has(item.evidenceType), item.title)
  }
  assert.ok(audited.references.some((item) => item.pmid === '30415629' && item.evidenceType === '原始研究'))
})

test('labels follow the source for any question, and animal studies are not systematic reviews', () => {
  const audited = auditConsultAnswer({
    question: '化合物 Z 的背景资料有哪些？',
    body: '化合物 Z 的背景资料见这些记录 [来源1][来源2][来源3][来源4][来源5][来源6][来源7]。',
    candidates: [
      paper({ pmid: '18000001', title: 'Compound Z lowers fasting glucose in Mice' }),
      paper({ pmid: '18000002', title: 'Compound Z and fasting glucose: a systematic review and meta-analysis' }),
      paper({ pmid: '18000003', title: 'Notes on compound Z', publicationTypes: ['Review', 'Journal Article'] }),
      paper({ pmid: '18000004', title: 'Compound Z lowers fasting glucose', publicationTypes: ['Journal Article'] }),
      { kind: 'kb', title: '《化合物 Z 讲义》第3页' },
      { kind: 'kb', title: '《化合物 Z 科普读本》第8页' },
      { kind: 'web', title: 'Compound Z official prescribing information', url: 'https://www.fda.gov/drugs/compound-z-label' },
    ],
  })
  const label = (pmid) => audited.references.find((item) => item.pmid === pmid)
  assert.equal(label('18000001').evidenceType, '原始研究')
  assert.notEqual(label('18000001').evidenceType, '系统综述')
  assert.equal(label('18000002').evidenceType, '系统综述')
  assert.equal(label('18000003').evidenceType, '系统综述')
  assert.equal(label('18000004').evidenceType, '原始研究')
  assert.equal(audited.references.find((item) => /讲义/.test(item.title)).evidenceType, '教科书/讲义')
  assert.equal(audited.references.find((item) => /科普读本/.test(item.title)).evidenceType, '科普书')
  assert.equal(audited.references.find((item) => /prescribing information/i.test(item.title)).evidenceType, '监管文件')
})

test('counted study claims cannot stand on a popular book alone', () => {
  const audited = auditConsultAnswer({
    question: '补锌能否缩短普通感冒病程？',
    body: '一项在三个独立实验室完成的观察纳入 1901 名成年人，主要终点是病程缩短，结果一致 [来源1]。这不能直接外推成日常建议。',
    candidates: [{ kind: 'kb', title: '《营养冷知识》第12页' }],
  })
  assert.doesNotMatch(audited.body, /1901|三个独立实验室|结果一致/)
  assert.match(audited.body, /不能直接外推/)
  assert.equal(audited.references.some((item) => /营养冷知识/.test(item.title)), false)
  assert.equal(audited.references.length, 0)
  assert.match(audited.body, /本节未附参考文献/)
  assert.match(stripBibliographySection(audited.body), /本节未附参考文献/)
  assert.doesNotMatch(blobOf(audited), /1901/)
})

test('a counted claim stays only when the cited primary matches the population', () => {
  const kept = auditConsultAnswer({
    question: '补锌能否缩短普通感冒病程？',
    body: '一项随机对照纳入 1901 名成年人，主要终点是病程 [来源1]。',
    candidates: [paper({
      pmid: '55500011',
      title: 'Zinc lozenges for the common cold: a randomized trial in adults',
    })],
  })
  assert.match(kept.body, /1901/)
  assert.ok(kept.references.some((item) => item.pmid === '55500011' && item.evidenceType === '原始研究'))
  const rejected = auditConsultAnswer({
    question: '补锌能否缩短普通感冒病程？',
    body: '有报告纳入 1901 名成年人并缩短了病程 [来源1]。',
    candidates: [paper({ pmid: '55500012', title: 'Zinc lowers glucose in Mice' })],
  })
  assert.doesNotMatch(rejected.body, /1901/)
  assert.equal(rejected.references.some((item) => item.pmid === '55500012'), false)
  assert.match(rejected.body, /本节未附参考文献/)
  const reviewOnly = auditConsultAnswer({
    question: '补锌能否缩短普通感冒病程？',
    body: '一项观察纳入 1901 名成年人 [来源1]。',
    candidates: [paper({ pmid: '55500013', title: 'Zinc and the common cold: a systematic review' })],
  })
  assert.doesNotMatch(reviewOnly.body, /1901/)
  assert.equal(reviewOnly.references.some((item) => item.pmid === '55500013'), false)
})

test('named trials need a primary whose title contains the name', () => {
  const missing = auditConsultAnswer({
    question: '强化降压能否降低心血管事件？',
    body: 'SPRINT 试验纳入了一万多名高血压患者，主要终点事件有所下降 [来源1]。',
    candidates: [{ kind: 'kb', title: '《内科手册》第40页' }],
  })
  assert.doesNotMatch(missing.body, /SPRINT/)
  assert.doesNotMatch(blobOf(missing), /SPRINT|PMID/)
  assert.match(missing.body, /不点名/)
  assert.match(missing.body, /本节未附参考文献/)
  assert.equal(missing.references.length, 0)

  const bound = auditConsultAnswer({
    question: '强化降压能否降低心血管事件？',
    body: 'SPRINT 试验纳入了一万多名高血压患者，主要终点事件有所下降 [来源1]。',
    candidates: [
      { kind: 'kb', title: '《内科手册》第40页' },
      paper({
        pmid: '55500021',
        title: 'A Randomized Trial of Intensive versus Standard Blood-Pressure Control (SPRINT)',
      }),
    ],
  })
  assert.match(bound.body, /SPRINT/)
  assert.ok(bound.references.some((item) => item.pmid === '55500021' && item.evidenceType === '原始研究'))
  assert.equal(bound.references.some((item) => /内科手册/.test(item.title)), false)
})

test('quoted study names without a primary paper are removed', () => {
  const audited = auditConsultAnswer({
    question: '北方人群的心血管随访说明了什么？',
    body: '「北方队列」研究报告了 800 例的主要终点 [来源1]。',
    candidates: [{ kind: 'kb', title: '《流行病学讲义》第15页' }],
  })
  assert.doesNotMatch(audited.body, /北方队列|800/)
  assert.match(audited.body, /本节未附参考文献/)
  assert.equal(audited.references.length, 0)
})

test('literature findings without a source are rewritten and the empty list is labeled', () => {
  const audited = auditConsultAnswer({
    question: '某复方能否用于健康人日常保健？',
    body: '已有文献在几种慢性病人群里做过探索，并报告了早期信号。也有人写成疾病人群探索。日常保健不能直接套用这些信号。',
    candidates: [
      paper({ pmid: '40537150', title: '脑卒中后的虚拟现实康复' }),
      paper({ pmid: '55500031', title: '某复方与日常保健的叙述' }),
    ],
  })
  assert.doesNotMatch(audited.body, /早期信号|慢性病人群|做过探索|疾病人群探索/)
  assert.match(audited.body, /不能直接/)
  assert.match(stripBibliographySection(audited.body), /本节未附参考文献/)
  assert.equal(audited.references.length, 0)
  assert.equal(audited.references.some((item) => item.pmid === '40537150' || item.pmid === '55500031'), false)
  assert.equal(audited.relatedReading.some((item) => item.pmid === '40537150'), false)
  assert.equal(audited.relatedReading.some((item) => item.pmid === '55500031'), true)
  assert.doesNotMatch(blobOf(audited), /40537150|虚拟现实/)
})

test('methods results need a primary paper, not a lecture note', () => {
  const missing = auditConsultAnswer({
    question: '一种血液标志物变了，能否说明干预已经有效？',
    body: '该标志物在验证队列中的 AUC 为 0.81，可预测死亡风险 [来源1]。\n它只是替代指标，不是临床终点。',
    candidates: [{ kind: 'kb', title: '《标志物讲义》第4页' }],
  })
  assert.doesNotMatch(missing.body, /0\.81|可预测死亡/)
  assert.match(missing.body, /不是临床终点/)
  assert.equal(missing.references.length, 0)
  assert.match(missing.body, /本节未附参考文献/)

  const bound = auditConsultAnswer({
    question: '一种血液标志物变了，能否说明干预已经有效？',
    body: '该标志物在验证队列中的 AUC 为 0.81 [来源1]。',
    candidates: [paper({
      pmid: '55500041',
      title: 'Development and validation of a blood marker in adults',
    })],
  })
  assert.match(bound.body, /0\.81/)
  assert.ok(bound.references.some((item) => item.pmid === '55500041' && item.evidenceType === '原始研究'))
})

test('same-language off-topic hits stay out of references, and further reading is capped', () => {
  const audited = auditConsultAnswer({
    question: '补锌能否缩短普通感冒病程？',
    body: '补锌与普通感冒的关系仍要分开看 [来源1]。',
    candidates: [
      paper({ pmid: '55500051', title: '脑卒中后的虚拟现实康复' }),
      paper({ pmid: '55500052', title: '补锌与普通感冒病程的随机对照试验' }),
      paper({ pmid: '55500053', title: '补锌与普通感冒的另一项记录' }),
      paper({ pmid: '55500054', title: '补锌与普通感冒的第三项记录' }),
      paper({ pmid: '55500055', title: '补锌与普通感冒的第四项记录' }),
    ],
  })
  const text = blobOf(audited)
  assert.doesNotMatch(text, /55500051|虚拟现实/)
  assert.equal(audited.references.some((item) => /补锌/.test(item.title)), false)
  assert.equal(audited.relatedReading.length, 3)
  assert.ok(audited.relatedReading.every((item) => /补锌|感冒/.test(item.title)))
})

test('a quantitative clause can be removed while a limit clause stays', () => {
  const audited = auditConsultAnswer({
    question: '补锌能否缩短普通感冒病程？',
    body: '三个独立实验室纳入 1901 名成年人且结果一致，但不能直接外推到日常使用 [来源1]。',
    candidates: [{ kind: 'kb', title: '《营养冷知识》第12页' }],
  })
  assert.doesNotMatch(audited.body, /1901|三个独立实验室|结果一致/)
  assert.match(audited.body, /不能直接外推/)
  assert.equal(audited.references.length, 0)
})

test('english answers follow the same primary-or-rewrite rule', () => {
  const audited = auditConsultAnswer({
    question: 'Does compound Z shorten the common cold?',
    lang: 'en',
    body: 'Three laboratories followed 1901 adults and the primary endpoint fell [source 1].',
    candidates: [{ kind: 'kb', title: 'A popular guide to compound Z, page 12' }],
  })
  assert.doesNotMatch(audited.body, /1901|laboratories/i)
  assert.match(audited.body, /This section has no reference list/)
  assert.equal(audited.references.length, 0)
})

test('citation numbers that are not in the list are removed', () => {
  const audited = auditConsultAnswer({
    question: '化合物 Z 的背景资料有哪些？',
    body: '背景见 [来源1]。另有人写成来源3，但列表里没有这一条。',
    candidates: [paper({ pmid: '55500061', title: 'Compound Z background notes' })],
  })
  assert.match(audited.body, /\[来源1\]/)
  assert.doesNotMatch(audited.body, /来源3/)
  assert.equal(audited.references.length, 1)
})

test('review metadata is labeled a systematic review in the reference list and in further reading', () => {
  const audited = auditConsultAnswer({
    question: '化合物 W 的人体研究有哪些？',
    body: '一项随机对照试验观察了化合物 W [来源1]。',
    candidates: [
      paper({
        pmid: '55510011',
        title: '化合物 W 的随机对照试验',
        publicationTypes: ['Journal Article', 'Randomized Controlled Trial'],
      }),
      paper({
        pmid: '55510012',
        title: '化合物 W：前景与未决问题',
        pubTypeList: { pubType: ['review', 'journal article'] },
      }),
      paper({
        pmid: '55510013',
        title: '化合物 W 在小鼠中的观察',
        publicationTypes: ['Journal Article'],
      }),
    ],
  })
  const text = formatAuditedConsultText(audited)
  assert.equal(audited.references.find((item) => item.pmid === '55510011').evidenceType, '原始研究')
  const relatedReview = audited.relatedReading.find((item) => item.pmid === '55510012')
  assert.ok(relatedReview)
  assert.equal(relatedReview.evidenceType, '系统综述')
  assert.match(text, /相关阅读[\s\S]*\[系统综述\][\s\S]*55510012/)
  const mouse = audited.relatedReading.find((item) => item.pmid === '55510013')
  assert.ok(mouse)
  assert.equal(mouse.evidenceType, '原始研究')
  assert.notEqual(mouse.evidenceType, '系统综述')
})

test('a later synthesis claim cannot hang on a different primary trial', () => {
  const question = '化合物 W 能否降低临床事件？'
  const primary = paper({
    pmid: '55510001',
    title: '化合物 W 与临床事件的随机对照试验',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial'],
    pubdate: '2018',
  })
  const body = '一项大型随机试验未显示主要事件下降 [来源1]。随后的荟萃分析报告了死亡风险下降的信号 [来源1]。'
  const hung = auditConsultAnswer({ question, body, candidates: [primary] })
  assert.match(hung.body, /主要事件/)
  assert.doesNotMatch(hung.body, /荟萃分析报告了死亡风险下降/)
  assert.match(hung.body, /没有可核对的对应文献/)
  const rewritten = hung.body.split('。').find((part) => /综述或荟萃/.test(part)) || ''
  assert.doesNotMatch(rewritten, /\[来源\d+\]/)
  assert.ok(hung.references.some((item) => item.pmid === '55510001' && item.evidenceType === '原始研究'))

  const narrative = paper({
    pmid: '55510004',
    title: '化合物 W 与临床事件',
    publicationTypes: ['Review', 'Journal Article'],
    pubdate: '2021',
  })
  const notMeta = auditConsultAnswer({ question, body, candidates: [primary, narrative] })
  assert.doesNotMatch(notMeta.body, /荟萃分析报告了死亡风险下降/)
  assert.equal(notMeta.references.some((item) => item.pmid === '55510004'), false)

  const early = paper({
    pmid: '55510003',
    title: '化合物 W 与临床事件的荟萃分析',
    publicationTypes: ['Meta-Analysis', 'Journal Article'],
    pubdate: '2010',
  })
  const tooEarly = auditConsultAnswer({ question, body, candidates: [primary, early] })
  assert.doesNotMatch(tooEarly.body, /荟萃分析报告了死亡风险下降/)
  assert.equal(tooEarly.references.some((item) => item.pmid === '55510003'), false)
  const earlySentence = tooEarly.body.split('。').find((part) => /综述或荟萃/.test(part)) || ''
  assert.doesNotMatch(earlySentence, /\[来源\d+\]/)

  const review = paper({
    pmid: '55510002',
    title: '化合物 W 与临床事件',
    publicationTypes: ['Meta-Analysis', 'Journal Article'],
    pubdate: '2021',
  })
  const bound = auditConsultAnswer({ question, body, candidates: [primary, review] })
  assert.match(bound.body, /荟萃分析报告了死亡风险下降/)
  const reviewItem = bound.references.find((item) => item.pmid === '55510002')
  assert.equal(reviewItem.evidenceType, '系统综述')
  const sentence = bound.body.split('。').find((part) => /荟萃分析报告了/.test(part))
  assert.match(sentence, new RegExp(`\\[来源${bound.references.indexOf(reviewItem) + 1}\\]`))
  assert.equal(bound.references.some((item) => item.pmid === '55510001'), true)

  const only = auditConsultAnswer({
    question,
    body: '随后的荟萃分析报告了死亡风险下降的信号 [来源1]。',
    candidates: [primary],
  })
  assert.doesNotMatch(only.body, /死亡风险下降的信号/)
  assert.equal(only.references.some((item) => item.pmid === '55510001'), false)
  assert.match(only.body, /本节未附参考文献/)
  assert.doesNotMatch(only.body, /\[来源\d+\]/)

  const english = auditConsultAnswer({
    question: 'Does compound W change clinical events?',
    lang: 'en',
    body: 'One randomized trial did not lower the primary event [source 1].\nA later meta-analysis reported a mortality signal [source 1].',
    candidates: [paper({
      pmid: '55510021',
      title: 'Compound W and clinical events: a randomized trial in adults',
      publicationTypes: ['Journal Article', 'Randomized Controlled Trial'],
      pubdate: '2018',
    })],
  })
  assert.match(english.body, /primary event/i)
  assert.doesNotMatch(english.body, /mortality signal/i)
  assert.match(english.body, /no citable matching source/)
  const withReview = auditConsultAnswer({
    question: 'Does compound W change clinical events?',
    lang: 'en',
    body: 'A later meta-analysis reported a mortality signal [source 1].',
    candidates: [
      paper({
        pmid: '55510021',
        title: 'Compound W and clinical events: a randomized trial in adults',
        publicationTypes: ['Journal Article', 'Randomized Controlled Trial'],
        pubdate: '2018',
      }),
      paper({
        pmid: '55510022',
        title: 'Compound W and clinical events',
        publicationTypes: ['Meta-Analysis'],
        pubdate: '2022',
      }),
    ],
  })
  assert.match(withReview.body, /mortality signal/i)
  assert.equal(withReview.references.find((item) => item.pmid === '55510022').evidenceType, 'Systematic review')
  assert.equal(withReview.references.some((item) => item.pmid === '55510021'), false)

  const reviewClaim = auditConsultAnswer({
    question: '化合物 W 的人体研究有哪些？',
    body: '一篇综述报告了化合物 W 的安全性信号 [来源1]。',
    candidates: [paper({
      pmid: '55510031',
      title: '化合物 W：前景与未决问题',
      publicationTypes: ['review'],
    })],
  })
  assert.match(reviewClaim.body, /安全性信号/)
  assert.equal(reviewClaim.references.find((item) => item.pmid === '55510031').evidenceType, '系统综述')
  const reviewOnPrimary = auditConsultAnswer({
    question: '化合物 W 的人体研究有哪些？',
    body: '一篇综述报告了化合物 W 的安全性信号 [来源1]。',
    candidates: [paper({
      pmid: '55510032',
      title: '化合物 W 的随机对照试验',
      publicationTypes: ['Randomized Controlled Trial', 'Journal Article'],
    })],
  })
  assert.doesNotMatch(reviewOnPrimary.body, /安全性信号/)
  assert.equal(reviewOnPrimary.references.some((item) => item.pmid === '55510032'), false)
})

test('PubMed publication types relabel reviews, and a network failure does not drop or invent records', async () => {
  const fetchImpl = async (url) => {
    assert.match(String(url), /55520011/)
    return {
      ok: true,
      async json() {
        return {
          result: {
            uids: ['55520011', '55520012', '55520013'],
            55520011: { uid: '55520011', title: 'trial', pubtype: ['Journal Article', 'Randomized Controlled Trial'] },
            55520012: { uid: '55520012', title: 'review', pubtype: ['Journal Article', 'Review'] },
            55520013: { uid: '55520013', title: 'mouse', pubtype: ['Journal Article'] },
          },
        }
      },
    }
  }
  const audited = await auditConsultAnswerResolved({
    question: '化合物 W 的人体研究有哪些？',
    body: '一项随机对照试验观察了化合物 W [来源1]。随后的荟萃分析报告了临床事件下降的信号 [来源1]。',
    candidates: [
      paper({ pmid: '55520011', title: '化合物 W 的随机对照试验' }),
      paper({ pmid: '55520012', title: '化合物 W：前景与未决问题' }),
      paper({ pmid: '55520013', title: '化合物 W 在小鼠中的观察' }),
    ],
  }, fetchImpl)
  assert.equal(audited.references.find((item) => item.pmid === '55520011').evidenceType, '原始研究')
  assert.doesNotMatch(audited.body, /荟萃分析报告了临床事件下降/)
  const review = audited.relatedReading.find((item) => item.pmid === '55520012')
  assert.ok(review)
  assert.equal(review.evidenceType, '系统综述')
  assert.equal(audited.references.some((item) => item.pmid === '55520012'), false)
  const mouse = audited.relatedReading.find((item) => item.pmid === '55520013')
  assert.ok(mouse)
  assert.equal(mouse.evidenceType, '原始研究')

  const dated = async (pubdate, pmid) => ({
    ok: true,
    async json() {
      return {
        result: {
          uids: ['55520021', pmid],
          55520021: { uid: '55520021', title: 'trial', pubtype: ['Randomized Controlled Trial'], pubdate: '2018 Jan' },
          [pmid]: { uid: pmid, title: 'review', pubtype: ['Meta-Analysis', 'Journal Article'], pubdate },
        },
      }
    },
  })
  const earlier = await auditConsultAnswerResolved({
    question: '化合物 W 能否降低临床事件？',
    body: '随后的荟萃分析报告了死亡风险下降的信号 [来源1]。',
    candidates: [
      paper({ pmid: '55520021', title: '化合物 W 与临床事件的随机对照试验' }),
      paper({ pmid: '55520022', title: '化合物 W 与临床事件' }),
    ],
  }, async () => dated('2010 Mar', '55520022'))
  assert.doesNotMatch(earlier.body, /死亡风险下降的信号/)
  assert.equal(earlier.references.some((item) => item.pmid === '55520022'), false)

  const later = await auditConsultAnswerResolved({
    question: '化合物 W 能否降低临床事件？',
    body: '随后的荟萃分析报告了死亡风险下降的信号 [来源1]。',
    candidates: [
      paper({ pmid: '55520021', title: '化合物 W 与临床事件的随机对照试验' }),
      paper({ pmid: '55520023', title: '化合物 W 与临床事件' }),
    ],
  }, async () => dated('2021 May', '55520023'))
  assert.match(later.body, /死亡风险下降的信号/)
  assert.equal(later.references.find((item) => item.pmid === '55520023').evidenceType, '系统综述')

  const offline = await auditConsultAnswerResolved({
    question: '化合物 W 的背景？',
    body: '背景见 [来源1]。',
    candidates: [paper({ pmid: '55520002', title: '化合物 W 背景记录' })],
  }, async () => { throw new Error('offline') })
  assert.ok(offline.references.some((item) => item.pmid === '55520002'))
  assert.doesNotMatch(JSON.stringify(offline), /55520999/)

  const missing = await auditConsultAnswerResolved({
    question: '化合物 W 的背景？',
    body: '背景见 [来源1]。',
    candidates: [paper({ pmid: '55520009', title: '化合物 W 背景记录' })],
  }, async () => ({
    ok: true,
    async json() {
      return { result: { uids: [], 55520009: { error: 'cannot get document summary' } } }
    },
  }))
  assert.equal(missing.references.some((item) => item.pmid === '55520009'), false)
  assert.doesNotMatch(JSON.stringify(missing), /55520008|10\.9999/)
})

test('editorials, comments, and letters are not labeled as original research', () => {
  const question = '化合物 W 的讨论有哪些？'
  const audited = auditConsultAnswer({
    question,
    body: '这些记录讨论了化合物 W，但不能单独当成疗效证据 [来源1][来源2][来源3]。',
    candidates: [
      paper({
        pmid: '37470774',
        title: '化合物 W：预测的下一步？',
        publicationTypes: ['Editorial', "Research Support, Non-U.S. Gov't", 'Comment'],
        evidenceTypeKey: 'primary',
      }),
      paper({
        pmid: '55530011',
        title: '关于化合物 W 的一封来信',
        publicationTypes: ['Letter', 'Journal Article'],
      }),
      paper({
        pmid: '55530012',
        title: '化合物 W 的短评',
        publicationTypes: ['Comment', 'Journal Article'],
      }),
      paper({
        pmid: '38896587',
        title: '化合物 W 与心血管',
        publicationTypes: ['Editorial'],
        evidenceTypeKey: 'primary',
      }),
      paper({
        pmid: '55530013',
        title: '化合物 W 的读者来信',
        publicationTypes: ['Letter'],
      }),
      paper({
        pmid: '55530014',
        title: '化合物 W 的另一则评论',
        publicationTypes: ['Comment'],
      }),
    ],
  })
  const expectCommentary = (list, pmid) => {
    const item = list.find((row) => row.pmid === pmid)
    assert.ok(item, pmid)
    assert.equal(item.evidenceType, '社论/评论')
    assert.notEqual(item.evidenceType, '原始研究')
    assert.notEqual(item.evidenceType, '系统综述')
  }
  for (const pmid of ['37470774', '55530011', '55530012']) expectCommentary(audited.references, pmid)
  for (const pmid of ['38896587', '55530013', '55530014']) expectCommentary(audited.relatedReading, pmid)
  const text = formatAuditedConsultText(audited)
  assert.match(text, /参考文献[\s\S]*\[社论\/评论\][\s\S]*37470774/)
  assert.match(text, /参考文献[\s\S]*\[社论\/评论\][\s\S]*55530011/)
  assert.match(text, /相关阅读[\s\S]*\[社论\/评论\][\s\S]*38896587/)
  assert.match(text, /相关阅读[\s\S]*\[社论\/评论\][\s\S]*55530013/)
  assert.doesNotMatch(text, /\[原始研究\]/)

  const english = auditConsultAnswer({
    lang: 'en',
    question: 'What does compound W discuss?',
    body: 'A note discusses compound W [source 1].',
    candidates: [
      paper({ pmid: '55530021', title: 'Compound W: a note', publicationTypes: ['Letter', 'Journal Article'] }),
      paper({ pmid: '55530022', title: 'Compound W commentary', publicationTypes: ['Editorial'] }),
    ],
  })
  assert.equal(english.references.find((item) => item.pmid === '55530021').evidenceType, 'Editorial or comment')
  assert.notEqual(english.references.find((item) => item.pmid === '55530021').evidenceType, 'Primary study')
  assert.equal(english.relatedReading.find((item) => item.pmid === '55530022').evidenceType, 'Editorial or comment')
})

test('PubMed editorial, comment, and letter types stay out of the original-research label', async () => {
  const fetchImpl = async () => ({
    ok: true,
    async json() {
      return {
        result: {
          uids: ['37470774', '38896587', '55530031'],
          37470774: {
            uid: '37470774',
            title: 'editorial',
            pubtype: ['Editorial', "Research Support, Non-U.S. Gov't", 'Comment'],
          },
          38896587: { uid: '38896587', title: 'editorial', pubtype: ['Editorial'] },
          55530031: { uid: '55530031', title: 'letter', pubtype: ['Letter', 'Journal Article'] },
        },
      }
    },
  })
  const audited = await auditConsultAnswerResolved({
    question: '化合物 W 的讨论有哪些？',
    body: '化合物 W 被拿来讨论预测，但这不等于临床获益 [来源1]。',
    candidates: [
      paper({ pmid: '37470774', title: '化合物 W：预测的下一步？', evidenceTypeKey: 'primary' }),
      paper({ pmid: '38896587', title: '化合物 W 与心血管', evidenceTypeKey: 'primary' }),
      paper({ pmid: '55530031', title: '关于化合物 W 的来信', evidenceTypeKey: 'primary' }),
    ],
  }, fetchImpl)
  assert.equal(audited.references.find((item) => item.pmid === '37470774').evidenceType, '社论/评论')
  assert.notEqual(audited.references.find((item) => item.pmid === '37470774').evidenceType, '原始研究')
  for (const pmid of ['38896587', '55530031']) {
    const item = audited.relatedReading.find((row) => row.pmid === pmid)
    assert.ok(item, pmid)
    assert.equal(item.evidenceType, '社论/评论')
    assert.notEqual(item.evidenceType, '原始研究')
  }
  const text = formatAuditedConsultText(audited)
  assert.match(text, /参考文献[\s\S]*\[社论\/评论\][\s\S]*37470774/)
  assert.match(text, /相关阅读[\s\S]*\[社论\/评论\][\s\S]*38896587/)
  assert.match(text, /相关阅读[\s\S]*\[社论\/评论\][\s\S]*55530031/)
  assert.doesNotMatch(text, /\[原始研究\]/)
})

test('an updated meta-analysis is not bound to an earlier review or a single trial', () => {
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const body = [
    '较早的 2014 年 Cochrane 综述曾提示补充维生素 D 可能延长寿命 [来源2]。',
    '但到 2019 年前后新增了 17 项随机对照试验 [来源1]，尤其是 VITAL 这类大研究后 [来源1]，更新的荟萃分析里死亡风险的降低就不再显著了 [来源2]。',
    '| 全因死亡 | 更新的荟萃分析发现，死亡风险下降不再有统计学意义 | [来源2]',
  ].join('\n')
  const audited = auditConsultAnswer({ question: Q4, body, candidates: [vital, cochrane] })
  assert.match(audited.body, /2014/)
  assert.match(audited.body, /综述曾提示|延长寿命/)
  assert.match(audited.body, /VITAL/)
  assert.doesNotMatch(audited.body, /17\s*项/)
  assert.doesNotMatch(audited.body, /不再显著|不再有统计学意义|死亡风险的降低|死亡风险下降/)
  assert.match(audited.body, /没有可核对的对应文献/)
  const earlyCite = Number(audited.body.slice(audited.body.indexOf('2014')).match(/\[来源(\d+)\]/)[1])
  assert.equal(audited.references[earlyCite - 1].pmid, '24414552')
  assert.equal(audited.references[earlyCite - 1].evidenceType, '系统综述')
  const vitalCite = Number(audited.body.slice(audited.body.search(/VITAL/i)).match(/\[来源(\d+)\]/)[1])
  assert.equal(audited.references[vitalCite - 1].pmid, '30415629')
  assert.equal(audited.references[vitalCite - 1].evidenceType, '原始研究')

  const onlyTrial = auditConsultAnswer({
    question: Q4,
    body: '更新的荟萃分析发现死亡风险下降不再有统计学意义 [来源1]。',
    candidates: [vital],
  })
  assert.doesNotMatch(onlyTrial.body, /不再有统计学意义|死亡风险下降/)
  assert.match(onlyTrial.body, /没有可核对的对应文献/)
  assert.equal(onlyTrial.references.some((item) => item.pmid === '30415629'), false)
  assert.doesNotMatch(onlyTrial.body, /\[来源\d+\]/)

  const splitFinding = auditConsultAnswer({
    question: Q4,
    body: '更新的荟萃分析发现，死亡风险下降不再有统计学意义 [来源1]。',
    candidates: [vital],
  })
  assert.doesNotMatch(splitFinding.body, /不再有统计学意义|死亡风险下降/)
  assert.match(splitFinding.body, /没有可核对的对应文献/)
  assert.equal(splitFinding.references.some((item) => item.pmid === '30415629'), false)
  assert.doesNotMatch(splitFinding.body, /\[来源\d+\]/)

  const parked = auditConsultAnswer({
    question: Q4,
    body: '更新的荟萃分析发现，死亡风险下降不再有统计学意义 [来源1]。',
    candidates: [vital, cochrane],
  })
  assert.doesNotMatch(parked.body, /不再有统计学意义|死亡风险下降/)
  assert.match(parked.body, /没有可核对的对应文献/)
  assert.equal(parked.references.some((item) => item.pmid === '24414552' || item.pmid === '30415629'), false)
  assert.ok(parked.relatedReading.some((item) => item.pmid === '24414552'))

  const laterMeta = paper({
    pmid: '55530101',
    title: 'Vitamin D supplementation and mortality: updated meta-analysis of randomized trials',
    publicationTypes: ['Meta-Analysis', 'Journal Article', 'Systematic Review'],
    pubdate: '2022 Mar',
  })
  const rebound = auditConsultAnswer({
    question: Q4,
    body: 'VITAL 试验未见主要事件下降 [来源1]。更新的荟萃分析里死亡风险的降低就不再显著了 [来源2]。',
    candidates: [vital, cochrane, laterMeta],
  })
  assert.match(rebound.body, /不再显著/)
  const sentence = rebound.body.split('。').find((part) => /不再显著/.test(part))
  const reboundCite = Number(sentence.match(/\[来源(\d+)\]/)[1])
  assert.equal(rebound.references[reboundCite - 1].pmid, '55530101')
  assert.equal(rebound.references[reboundCite - 1].evidenceType, '系统综述')
  assert.notEqual(rebound.references[reboundCite - 1].pmid, '24414552')
  assert.notEqual(rebound.references[reboundCite - 1].pmid, '30415629')
  assert.equal(rebound.references.some((item) => item.pmid === '30415629'), true)
  assert.equal(rebound.references.some((item) => item.pmid === '24414552'), false)
})

test('an updated meta-analysis after new trials is not left on the 2014 Cochrane review', () => {
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const vitalUndated = paper({ ...vital, pubdate: '' })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const prodSentence = '加入这些新试验后的更新荟萃分析发现，**死亡率风险的降低不再具有统计学意义**；不过补充维生素 D3 似乎仍可能降低癌症死亡风险 [来源2]，但效应量很小。'
  const prodTable = '| 全因死亡 | 更新荟萃分析后不再有统计学意义 | 不支持 |'
  const finding = /不再具有统计学意义|不再有统计学意义|死亡率风险的降低|似乎仍可能降低癌症死亡风险/

  const shaped = auditConsultAnswer({
    question: Q4,
    body: [
      '但后续新增的大样本随机对照试验改变了结论，尤其是 VITAL 研究纳入了 25000 多名男性和女性，结果是：维生素 D 和鱼油都不能预防主要心血管事件、癌症，也不能预防过早死亡 [来源1]。',
      prodSentence,
      prodTable,
    ].join('\n'),
    candidates: [vital, cochrane],
  })
  assert.doesNotMatch(shaped.body, finding)
  assert.match(shaped.body, /没有可核对的对应文献/)
  assert.match(shaped.body, /VITAL/)
  assert.equal(shaped.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(shaped.references.some((item) => item.pmid === '30415629'), true)

  const bare = auditConsultAnswer({
    question: Q4,
    body: `${prodSentence}\n${prodTable}`,
    candidates: [vital, cochrane],
  })
  assert.doesNotMatch(bare.body, finding)
  assert.match(bare.body, /没有可核对的对应文献/)
  assert.equal(bare.references.some((item) => item.pmid === '24414552'), false)
  assert.doesNotMatch(bare.body, /\[来源\d+\]/)

  const citedReviewOnly = auditConsultAnswer({
    question: Q4,
    body: [
      'VITAL 研究纳入了 25000 多名男性和女性 [来源2]。',
      prodSentence,
      prodTable,
    ].join('\n'),
    candidates: [vitalUndated, cochrane],
  })
  assert.doesNotMatch(citedReviewOnly.body, finding)
  assert.match(citedReviewOnly.body, /没有可核对的对应文献/)
  assert.match(citedReviewOnly.body, /VITAL/)
  assert.equal(citedReviewOnly.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(citedReviewOnly.references.some((item) => item.pmid === '30415629'), true)

  const splitLead = auditConsultAnswer({
    question: Q4,
    body: '加入这些新试验后，荟萃分析发现，死亡率风险的降低不再具有统计学意义 [来源2]。',
    candidates: [vital, cochrane],
  })
  assert.doesNotMatch(splitLead.body, finding)
  assert.match(splitLead.body, /没有可核对的对应文献/)
  assert.equal(splitLead.references.some((item) => item.pmid === '24414552'), false)

  const laterMeta = paper({
    pmid: '55530102',
    title: 'Vitamin D supplementation and mortality: an updated meta-analysis of randomized trials',
    publicationTypes: ['Meta-Analysis', 'Journal Article', 'Systematic Review'],
    pubdate: '2022 Mar',
  })
  const kept = auditConsultAnswer({
    question: Q4,
    body: 'VITAL 研究纳入了 25000 多名男性和女性 [来源2]。加入这些新试验后的更新荟萃分析发现，死亡率风险的降低不再具有统计学意义 [来源2]。',
    candidates: [vitalUndated, cochrane, laterMeta],
  })
  assert.match(kept.body, /不再具有统计学意义/)
  const keptSentence = kept.body.split('。').find((part) => /不再具有统计学意义/.test(part))
  const keptCite = Number(keptSentence.match(/\[来源(\d+)\]/)[1])
  assert.equal(kept.references[keptCite - 1].pmid, '55530102')
  assert.equal(kept.references[keptCite - 1].evidenceType, '系统综述')
  assert.equal(kept.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(kept.references.some((item) => item.pmid === '30415629'), true)
})

test('an updated meta-analysis split across table columns is not bound to an earlier review', () => {
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const vitalUndated = paper({ ...vital, pubdate: '' })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const editorial = paper({
    pmid: '55530111',
    title: 'Vitamin D and the Cardiovascular System',
    publicationTypes: ['Editorial'],
    pubdate: '2024 Jun',
  })
  const narrative = paper({
    pmid: '55530112',
    title: 'Vitamin D and musculoskeletal outcomes in postmenopausal women: a narrative overview',
    publicationTypes: ['Review', 'Journal Article'],
    pubdate: '2024 Aug',
  })
  // Production Q4, 2026-12-06, session 30e9a8a9-7277-4971-8c1a-e28d2cda00c4.
  // Updated-meta wording is in one cell; the mortality finding is in the next.
  const prodRow = '| 2014 年 Cochrane 系统评价，以及后续纳入新的大型随机试验后的更新分析 | 更新后死亡率降低不再有统计学意义；维生素 D₃ 似乎可小幅降低死于癌症的风险，但效果很小 | 这说明对癌症死亡有一点信号，但对癌症发生和总死亡获益不明显 | [来源2]'
  const finding = /不再有统计学意义|更新后死亡率|后续纳入新的大型随机试验|小幅降低死于癌症|有一点信号/
  const body = [
    '| 证据 | 主要结果 | 关键限度 |',
    '|---|---|---|',
    'VITAL 试验没有降低主要心血管事件或癌症发生 [来源1]。',
    prodRow,
  ].join('\n')

  const split = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [vital, cochrane],
  })
  assert.doesNotMatch(split.body, finding)
  assert.match(split.body, /没有可核对的对应文献/)
  assert.match(split.body, /主要结果/)
  assert.match(split.body, /VITAL/)
  assert.equal(split.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(split.references.some((item) => item.pmid === '30415629'), true)
  assert.doesNotMatch(split.body, /24414552/)

  const distracted = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [vital, cochrane, editorial, narrative],
  })
  assert.doesNotMatch(distracted.body, finding)
  assert.match(distracted.body, /没有可核对的对应文献/)
  assert.equal(distracted.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(distracted.references.some((item) => item.pmid === '55530111'), false)
  assert.equal(distracted.references.some((item) => item.pmid === '55530112'), false)

  const findingFirst = auditConsultAnswer({
    question: Q4,
    body: [
      'VITAL 试验没有降低主要心血管事件或癌症发生 [来源1]。',
      '| 死亡率降低不再有统计学意义 | 后续纳入新的大型随机试验后的更新分析 | [来源2]',
    ].join('\n'),
    candidates: [vital, cochrane, narrative],
  })
  assert.doesNotMatch(findingFirst.body, /不再有统计学意义|后续纳入新的大型随机试验|更新分析/)
  assert.match(findingFirst.body, /没有可核对的对应文献/)
  assert.equal(findingFirst.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(findingFirst.references.some((item) => item.pmid === '55530112'), false)

  const otherColumns = auditConsultAnswer({
    question: Q4,
    body: '| 后来的荟萃分析 | 死亡风险下降不再有统计学意义 | [来源1]',
    candidates: [cochrane],
  })
  assert.doesNotMatch(otherColumns.body, /不再有统计学意义|死亡风险下降|后来的荟萃分析/)
  assert.match(otherColumns.body, /没有可核对的对应文献/)
  assert.equal(otherColumns.references.some((item) => item.pmid === '24414552'), false)

  const earlyReview = auditConsultAnswer({
    question: Q4,
    body: '| 2014 年 Cochrane 系统评价 | 维生素 D₃ 与癌症死亡风险下降有关 | [来源1]',
    candidates: [cochrane],
  })
  assert.match(earlyReview.body, /2014/)
  assert.match(earlyReview.body, /癌症死亡风险下降/)
  assert.equal(earlyReview.references.some((item) => item.pmid === '24414552'), true)

  const laterMeta = paper({
    pmid: '55530103',
    title: 'Vitamin D supplementation and mortality: an updated meta-analysis of randomized trials',
    publicationTypes: ['Meta-Analysis', 'Journal Article', 'Systematic Review'],
    pubdate: '2022 Mar',
  })
  const kept = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [vitalUndated, cochrane, laterMeta, editorial, narrative],
  })
  assert.match(kept.body, /不再有统计学意义/)
  assert.match(kept.body, /后续纳入新的大型随机试验后的更新分析/)
  const keptRow = kept.body.split('\n').find((part) => /不再有统计学意义/.test(part))
  const keptCite = Number(keptRow.match(/\[来源(\d+)\]/)[1])
  assert.equal(kept.references[keptCite - 1].pmid, '55530103')
  assert.equal(kept.references[keptCite - 1].evidenceType, '系统综述')
  assert.equal(kept.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(kept.references.some((item) => item.pmid === '55530111'), false)
  assert.equal(kept.references.some((item) => item.pmid === '55530112'), false)
  assert.equal(kept.references.some((item) => item.pmid === '30415629'), true)

  const english = auditConsultAnswer({
    question: 'Can vitamin D supplements lower cardiovascular disease or cancer risk in healthy adults?',
    lang: 'en',
    body: [
      'The VITAL trial did not lower the primary cardiovascular event [source 1].',
      '| a later meta-analysis | all-cause mortality reduction was no longer statistically significant | [source 2]',
    ].join('\n'),
    candidates: [vital, cochrane],
  })
  assert.match(english.body, /primary cardiovascular event/i)
  assert.doesNotMatch(english.body, /no longer statistically significant/i)
  assert.match(english.body, /no citable matching source/)
  assert.equal(english.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(english.references.some((item) => item.pmid === '30415629'), true)
})

test('later meta wording split from its citation, and an off-topic pediatric review, are not left in place', () => {
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const pediatric = paper({
    pmid: '42864371',
    title: 'Effect of vitamin D supplementation on serum vitamin D levels and health outcomes in pediatric population with obesity/overweight: a systematic review and meta-analysis',
    publicationTypes: ['Journal Article', 'Systematic Review', 'Meta-Analysis'],
    pubdate: '2026 Nov',
  })
  const editorial = paper({
    pmid: '55530131',
    title: 'Vitamin D and the Cardiovascular System',
    publicationTypes: ['Editorial'],
    pubdate: '2024 Jun',
  })
  const narrative = paper({
    pmid: '55530132',
    title: 'Vitamin D and cardiovascular disease in adults: a narrative overview',
    publicationTypes: ['Review', 'Journal Article'],
    pubdate: '2024 Aug',
  })
  const laterMeta = paper({
    pmid: '55530121',
    title: 'Vitamin D supplementation and mortality in adults: an updated meta-analysis of randomized trials',
    publicationTypes: ['Meta-Analysis', 'Journal Article', 'Systematic Review'],
    pubdate: '2022 Mar',
  })
  const table = '| 更新后的荟萃分析 | 全因死亡风险降低不再有统计学意义；维生素 D3 可能降低癌症死亡风险，但效果很小 | 癌症方面是微弱信号，不是强烈防癌依据 |'
  const weakened = '早期 Cochrane 系统评价曾提示补维生素 D 可能延长寿命 [来源2]，但后续加入 VITAL 等大型试验后 [来源1]，结论被明显削弱 [来源3]。'
  const pooled = 'VITAL 没有看到补 D 降低癌症发生率；更新后的汇总分析看到维生素 D3 似乎能降低癌症死亡风险，但效果很小 [来源1]。'
  const banned = /更新后的荟萃分析|不再有统计学意义|可能降低癌症死亡风险|微弱信号|结论被明显削弱|更新后的汇总分析|似乎能降低癌症死亡风险/
  const body = [
    '## 大型试验的主要结论 [来源1]',
    '',
    '| 证据 | 主要结果 | 关键限度 |',
    '|---|---|---|',
    table,
    weakened,
    pooled,
  ].join('\n')
  const citePmid = (audited, snippet) => {
    const at = audited.body.indexOf(snippet)
    assert.ok(at >= 0, snippet)
    const n = Number(audited.body.slice(at, at + snippet.length + 80).match(/\[来源(\d+)\]/)[1])
    return audited.references[n - 1].pmid
  }

  const audited = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [vital, pediatric, cochrane, editorial, narrative],
  })
  assert.doesNotMatch(audited.body, banned)
  assert.match(audited.body, /没有可核对的对应文献/)
  assert.match(audited.body, /VITAL/)
  assert.match(audited.body, /没有看到补 D 降低癌症发生率/)
  assert.equal(citePmid(audited, '没有看到补 D'), '30415629')
  assert.equal(audited.references.some((item) => item.pmid === '42864371'), false)
  assert.equal(audited.relatedReading.some((item) => item.pmid === '42864371'), false)
  assert.equal(audited.references.some((item) => item.pmid === '55530131'), false)
  assert.equal(audited.references.some((item) => item.pmid === '55530132'), false)
  if (/延长寿命|早期 Cochrane/.test(audited.body)) {
    assert.equal(citePmid(audited, /延长寿命/.test(audited.body) ? '延长寿命' : '早期 Cochrane'), '24414552')
  }

  const swapped = auditConsultAnswer({
    question: Q4,
    body: [
      '大型试验的主要结论 [来源1]',
      '| 全因死亡风险降低不再有统计学意义 | 更新后的荟萃分析 | 癌症方面是微弱信号，不是强烈防癌依据 |',
    ].join('\n'),
    candidates: [vital, pediatric, cochrane, narrative],
  })
  assert.doesNotMatch(swapped.body, /不再有统计学意义|更新后的荟萃分析|微弱信号/)
  assert.match(swapped.body, /没有可核对的对应文献/)
  assert.equal(swapped.references.some((item) => item.pmid === '42864371'), false)
  assert.equal(swapped.references.some((item) => item.pmid === '24414552'), false)

  const kept = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [vital, pediatric, cochrane, laterMeta, editorial, narrative],
  })
  for (const snippet of ['不再有统计学意义', '结论被明显削弱', '似乎能降低癌症死亡风险']) {
    assert.equal(citePmid(kept, snippet), '55530121', snippet)
  }
  assert.equal(kept.references.find((item) => item.pmid === '55530121').evidenceType, '系统综述')
  assert.equal(kept.references.some((item) => item.pmid === '42864371'), false)
  assert.equal(kept.references.some((item) => item.pmid === '55530131'), false)
  assert.equal(kept.references.some((item) => item.pmid === '55530132'), false)
  assert.equal(citePmid(kept, '没有看到补 D'), '30415629')
  if (/延长寿命/.test(kept.body)) assert.equal(citePmid(kept, '延长寿命'), '24414552')
})

test('CKD and newly diagnosed diabetes vitamin D papers stay out of references for the healthy-adult question', () => {
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const adultTrial = paper({
    pmid: '55530141',
    title: 'Vitamin D supplementation and cardiovascular events in healthy adults: a randomized trial',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial'],
    pubdate: '2018 Jun',
  })
  const ckd = paper({
    pmid: '19821446',
    title: 'Vitamin D compounds for people with chronic kidney disease not requiring dialysis',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2009 Oct 7',
    kind: 'cochrane',
    journal: 'Cochrane Database Syst Rev',
  })
  const diabetes = paper({
    pmid: '42751891',
    title: 'Vitamin D metabolites, genetic variants, and risk of cardiovascular diseases among individuals with newly diagnosed type 2 diabetes: a prospective study',
    publicationTypes: ['Journal Article'],
    pubdate: '2026 Oct 5',
  })
  const pediatric = paper({
    pmid: '42864371',
    title: 'Effect of vitamin D supplementation on serum vitamin D levels and health outcomes in pediatric population with obesity/overweight: a systematic review and meta-analysis',
    publicationTypes: ['Journal Article', 'Systematic Review', 'Meta-Analysis'],
    pubdate: '2026 Nov',
  })
  const audited = auditConsultAnswer({
    question: Q4,
    body: [
      'VITAL 试验没有降低健康成年人的主要心血管事件或癌症发生 [来源1]。',
      '2014 年 Cochrane 系统评价报告，补充维生素 D 与成人全因死亡风险下降有关 [来源2]。',
      '另一项健康成年人的随机试验补充维生素 D 后，主要心血管事件没有下降 [来源3]。',
      '非透析慢性肾病患者使用维生素 D 化合物的系统评价也讨论了生化指标 [来源4]。',
      '新诊断 2 型糖尿病患者中，维生素 D 代谢物与心血管风险的前瞻性观察显示相关 [来源5]。',
      '儿童肥胖人群的维生素 D 补充综述不在本题范围 [来源6]。',
    ].join('\n'),
    candidates: [vital, cochrane, adultTrial, ckd, diabetes, pediatric],
  })
  for (const pmid of ['19821446', '42751891', '42864371']) {
    assert.equal(audited.references.some((item) => item.pmid === pmid), false, pmid)
    assert.equal(audited.relatedReading.some((item) => item.pmid === pmid), false, pmid)
  }
  assert.equal(audited.references.find((item) => item.pmid === '30415629').evidenceType, '原始研究')
  assert.equal(audited.references.find((item) => item.pmid === '24414552').evidenceType, '系统综述')
  assert.equal(audited.references.some((item) => item.pmid === '55530141'), true)
})

test('diabetes-incidence papers stay out of references and a NEJM row is not left on D-Health', () => {
  const dhealth = paper({
    pmid: '37380191',
    title: 'Vitamin D supplementation and major cardiovascular events: D-Health randomised controlled trial',
    journal: 'BMJ',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial'],
    pubdate: '2023 Jun 28',
  })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const diabetesIncidence = paper({
    pmid: '40199888',
    title: 'Vitamin D supplementation vs. placebo and incident type 2 diabetes in an ancillary study of the randomized Vitamin D and Omega-3 Trial',
    journal: 'Nat Commun',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2025 Apr 8',
  })
  const diabetesMeta = paper({
    pmid: '55530221',
    title: 'Vitamin D supplementation and incident type 2 diabetes: a meta-analysis of randomized trials',
    publicationTypes: ['Meta-Analysis', 'Systematic Review', 'Journal Article'],
    pubdate: '2024 Jan',
  })
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const fracture = paper({
    pmid: '24729336',
    title: 'Vitamin D and vitamin D analogues for preventing fractures in post-menopausal women and older men',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Apr 14',
    kind: 'cochrane',
  })
  const ckd = paper({
    pmid: '19821446',
    title: 'Vitamin D compounds for people with chronic kidney disease not requiring dialysis',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2009 Oct 7',
    kind: 'cochrane',
  })
  const diabetesObs = paper({
    pmid: '42751891',
    title: 'Vitamin D metabolites, genetic variants, and risk of cardiovascular diseases among individuals with newly diagnosed type 2 diabetes: a prospective study',
    publicationTypes: ['Journal Article'],
    pubdate: '2026 Oct 5',
  })
  const citePmid = (audited, snippet) => {
    const at = audited.body.indexOf(snippet)
    assert.ok(at >= 0, snippet)
    const n = Number(audited.body.slice(at, at + snippet.length + 80).match(/\[来源(\d+)\]/)[1])
    return audited.references[n - 1].pmid
  }
  const audited = auditConsultAnswer({
    question: Q4,
    body: [
      '从目前最有力的大型随机对照证据看，健康成年人为了降低心血管疾病或癌症风险而常规补充维生素 D，没有被证实有效 [来源1]。',
      '| 证据 | 研究类型 | 对心血管/癌症预防的结论 |',
      '| --- | --- | --- |',
      '| D-Health 大型随机对照试验 | 补充维生素 D 未观察到主要心血管事件风险下降 | [来源1] |',
      '| NEJM 发表的大型随机对照试验 | 未观察到癌症或主要心血管事件风险显著下降 | [来源1] |',
      '| Cochrane 系统评价 | 较早证据曾提示维生素 D3 可能与全因死亡率小幅下降有关，但这不能直接等同于预防心血管事件或癌症 | [来源2] |',
      '后来的 D-Health 等大型随机试验则更直接地看了心血管事件、癌症等硬终点 [来源3]，结果没有看到补充维生素 D 带来明确预防获益 [来源1][来源4]。',
      '一项附属分析把主终点放在 2 型糖尿病发病 [来源3]。',
      '预防骨折是单独议题 [来源5]。',
    ].join('\n'),
    candidates: [dhealth, cochrane, diabetesIncidence, vital, fracture, ckd, diabetesObs, diabetesMeta],
  })
  for (const pmid of ['40199888', '55530221', '19821446', '42751891']) {
    assert.equal(audited.references.some((item) => item.pmid === pmid), false, pmid)
    assert.equal(audited.relatedReading.some((item) => item.pmid === pmid), false, pmid)
  }
  assert.equal(citePmid(audited, '未观察到主要心血管事件风险下降'), '37380191')
  assert.equal(citePmid(audited, '未观察到癌症或主要心血管事件风险显著下降'), '30415629')
  assert.equal(citePmid(audited, '硬终点'), '37380191')
  assert.equal(citePmid(audited, '曾提示'), '24414552')
  assert.equal(citePmid(audited, '预防骨折是单独议题'), '24729336')
  assert.equal(audited.references.some((item) => item.pmid === '30415629'), true)
  assert.doesNotMatch(audited.body, /2\s*型糖尿病发病|40199888|55530221/)
  assert.match(audited.body, /没有可核对的出处/)
})

test('a fish-oil result is not left on the vitamin D primary', () => {
  const dhealth = paper({
    pmid: '37380191',
    title: 'Vitamin D supplementation and major cardiovascular events: D-Health randomised controlled trial',
    journal: 'BMJ',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial'],
    pubdate: '2023 Jun 28',
  })
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    journal: 'N Engl J Med',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const omega = paper({
    pmid: '30415637',
    title: 'Marine n-3 Fatty Acids and Prevention of Cardiovascular Disease and Cancer',
    journal: 'N Engl J Med',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const fishOutcome = /鱼油均未|和鱼油均|与鱼油均|鱼油都不能|鱼油未预防|更新后的证据方向/
  const citeOnLine = (audited, snippet) => {
    const line = audited.body.split('\n').find((item) => item.includes(snippet))
    assert.ok(line, snippet)
    const n = Number(line.match(/\[来源(\d+)\]/)[1])
    return audited.references[n - 1].pmid
  }
  const row = [
    '| 试验/证据 | 设计 | 主要结论 |',
    '| --- | --- | --- |',
    '| VITAL，2019 | 25,000 多名成年人随机分至维生素D、鱼油、两者、安慰剂 | 维生素D和鱼油均未预防主要心血管事件或癌症，也未降低过早死亡。 | [来源2] |',
    '| D-Health，2023 | 大型随机对照试验，聚焦维生素D与主要心血管事件 | 作为后续大型试验之一，更新后的证据方向仍是未显示明确心血管预防获益。 | [来源1] |',
  ].join('\n')
  const onlyVitamin = auditConsultAnswer({
    question: Q4,
    body: row,
    candidates: [dhealth, vital],
  })
  assert.doesNotMatch(onlyVitamin.body, fishOutcome)
  assert.match(onlyVitamin.body, /维生素D未预防主要心血管事件或癌症/)
  assert.match(onlyVitamin.body, /未显示明确心血管预防获益/)
  assert.equal(citeOnLine(onlyVitamin, '25,000'), '30415629')
  assert.equal(citeOnLine(onlyVitamin, '维生素D未预防'), '30415629')
  assert.equal(citeOnLine(onlyVitamin, '未显示明确心血管预防获益'), '37380191')
  assert.equal(onlyVitamin.references.some((item) => item.pmid === '30415637'), false)
  assert.match(onlyVitamin.body, /随机分至维生素D、鱼油/)

  const fishOnly = auditConsultAnswer({
    question: Q4,
    body: '鱼油未预防主要心血管事件或癌症 [来源2]。\nVITAL 试验里维生素 D 未预防主要心血管事件 [来源2]。',
    candidates: [dhealth, vital],
  })
  assert.doesNotMatch(fishOnly.body, /鱼油未预防/)
  assert.match(fishOnly.body, /没有可核对的原始论文/)
  assert.equal(citeOnLine(fishOnly, '维生素 D 未预防'), '30415629')

  const withOmega = auditConsultAnswer({
    question: Q4,
    body: row,
    candidates: [dhealth, vital, omega],
  })
  assert.match(withOmega.body, /鱼油未预防主要心血管事件或癌症/)
  assert.equal(citeOnLine(withOmega, '维生素D未预防'), '30415629')
  assert.equal(citeOnLine(withOmega, '鱼油未预防'), '30415637')
  assert.notEqual(citeOnLine(withOmega, '鱼油未预防'), '30415629')
  assert.equal(citeOnLine(withOmega, '未显示明确心血管预防获益'), '37380191')
})

test('post-2019 update wording and a later trial count are not left on one trial or the 2014 review', () => {
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const editorial = paper({
    pmid: '55530161',
    title: 'Vitamin D and the Cardiovascular System',
    publicationTypes: ['Editorial'],
    pubdate: '2024 Jun',
  })
  const narrative = paper({
    pmid: '55530162',
    title: 'Vitamin D and cardiovascular disease in postmenopausal women: a narrative overview',
    publicationTypes: ['Review', 'Journal Article'],
    pubdate: '2024 Aug',
  })
  const laterMeta = paper({
    pmid: '55530151',
    title: 'Vitamin D supplementation and mortality in adults: an updated meta-analysis of randomized trials',
    publicationTypes: ['Meta-Analysis', 'Journal Article', 'Systematic Review'],
    pubdate: '2022 Mar',
  })
  const banned = /2019 年之后加入的大样本研究|后来又有 17 项|17\s*项随机对照试验|还保留的一点信号|降低死于癌症的风险|大型更新后不再有统计学显著获益/
  const body = [
    '对健康成年人，常规补充维生素 D 目前不被大型试验支持用来专门降低心血管病或癌症发生率或全因死亡率 [来源1]。2019 年之后加入的大样本研究改变了早年的乐观估计。',
    '## Cochrane 系统评价的更新轨迹',
    '2014 年的 Cochrane 系统评价曾提示 [来源2]，补充维生素 D 可能降低全因死亡率。但后来又有 17 项随机对照试验发表 [来源1]，其中一些规模非常大',
    '目前还保留的一点信号是：维生素 D3 补充似乎确实能降低死于癌症的风险，但效果很小。',
    '| 项目 | 现有证据支持的情况 | 不支持的情况 |',
    '|---|---|---|',
    '| 全因死亡 | 大型更新后不再有统计学显著获益 | 不等于所有人群都无获益 |',
    'VITAL 研究把 25000 多名男性和女性随机分到维生素 D 组 [来源1]。',
  ].join('\n')
  const citePmid = (audited, snippet) => {
    const at = audited.body.indexOf(snippet)
    assert.ok(at >= 0, snippet)
    const n = Number(audited.body.slice(at, at + snippet.length + 80).match(/\[来源(\d+)\]/)[1])
    return audited.references[n - 1].pmid
  }

  const audited = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [vital, cochrane, editorial, narrative],
  })
  assert.doesNotMatch(audited.body, banned)
  assert.match(audited.body, /没有可核对的对应文献/)
  assert.match(audited.body, /25000\s*多名/)
  assert.equal(citePmid(audited, '25000'), '30415629')
  assert.match(audited.body, /2014 年的 Cochrane 系统评价曾提示/)
  assert.match(audited.body, /可能降低全因死亡率/)
  assert.equal(citePmid(audited, '2014 年的 Cochrane'), '24414552')
  assert.equal(audited.references.some((item) => item.pmid === '55530161'), false)
  assert.equal(audited.references.some((item) => item.pmid === '55530162'), false)

  const kept = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [vital, cochrane, laterMeta, editorial, narrative],
  })
  for (const snippet of ['2019 年之后加入的大样本研究', '17 项随机对照试验', '还保留的一点信号', '大型更新后不再有统计学显著获益']) {
    assert.equal(citePmid(kept, snippet), '55530151', snippet)
  }
  assert.notEqual(citePmid(kept, '17 项随机对照试验'), '30415629')
  assert.notEqual(citePmid(kept, '17 项随机对照试验'), '24414552')
  assert.equal(citePmid(kept, '25000'), '30415629')
  assert.equal(citePmid(kept, '2014 年的 Cochrane'), '24414552')
  assert.equal(kept.references.some((item) => item.pmid === '55530161'), false)
  assert.equal(kept.references.some((item) => item.pmid === '55530162'), false)
})

test('a follow-up meta label split across table cells is not left without a later review', () => {
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const editorial = paper({
    pmid: '38896587',
    title: 'Vitamin D and the Cardiovascular System',
    publicationTypes: ['Editorial'],
    pubdate: '2024 Jun',
  })
  const narrative = paper({
    pmid: '55530172',
    title: 'Vitamin D and cardiovascular disease in adults: a narrative overview',
    publicationTypes: ['Review', 'Journal Article'],
    pubdate: '2024 Aug',
  })
  const laterMeta = paper({
    pmid: '55530171',
    title: 'Vitamin D supplementation and mortality in adults: an updated meta-analysis of randomized trials',
    publicationTypes: ['Meta-Analysis', 'Journal Article', 'Systematic Review'],
    pubdate: '2022 Mar',
  })
  const official = '| 后续更新荟萃分析 | 总死亡率下降不再有统计学意义；维生素 D3 对癌症死亡可能只有很小获益 |'
  const banned = /后续更新荟萃分析|总死亡率下降不再有统计学意义|癌症死亡可能只有很小获益|很小获益/
  const citePmid = (audited, snippet) => {
    const at = audited.body.indexOf(snippet)
    assert.ok(at >= 0, snippet)
    const n = Number(audited.body.slice(at, at + snippet.length + 80).match(/\[来源(\d+)\]/)[1])
    return audited.references[n - 1].pmid
  }
  const body = [
    '| VITAL 研究，25000 多名成年人 | 维生素 D 与鱼油均未预防主要心血管事件、癌症或过早死亡 | [来源1]',
    official,
    '2014 年的 Cochrane 系统评价曾提示补充维生素 D 可能降低全因死亡率 [来源2]。',
  ].join('\n')

  const audited = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [vital, cochrane, editorial, narrative],
  })
  assert.doesNotMatch(audited.body, banned)
  assert.match(audited.body, /没有可核对的对应文献/)
  assert.match(audited.body, /25000\s*多名/)
  assert.equal(citePmid(audited, '25000'), '30415629')
  assert.match(audited.body, /2014 年的 Cochrane 系统评价曾提示/)
  assert.equal(citePmid(audited, '2014 年的 Cochrane'), '24414552')
  assert.equal(audited.references.some((item) => item.pmid === '38896587'), false)
  assert.equal(audited.references.some((item) => item.pmid === '55530172'), false)

  const swapped = auditConsultAnswer({
    question: Q4,
    body: '| 维生素 D3 对癌症死亡可能只有很小获益 | 后续的更新荟萃分析 |',
    candidates: [vital, cochrane, editorial, narrative],
  })
  assert.doesNotMatch(swapped.body, /很小获益|后续的更新荟萃分析/)
  assert.match(swapped.body, /没有可核对的对应文献/)
  assert.equal(swapped.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(swapped.references.some((item) => item.pmid === '38896587'), false)

  const pooled = auditConsultAnswer({
    question: Q4,
    body: '| 后来更新汇总分析 | 总死亡率下降不再有统计学意义 |',
    candidates: [vital, cochrane, narrative],
  })
  assert.doesNotMatch(pooled.body, /后来更新汇总分析|总死亡率下降不再有统计学意义/)
  assert.match(pooled.body, /没有可核对的对应文献/)
  assert.equal(pooled.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(pooled.references.some((item) => item.pmid === '55530172'), false)

  const kept = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [vital, cochrane, editorial, narrative, laterMeta],
  })
  assert.equal(citePmid(kept, '后续更新荟萃分析'), '55530171')
  assert.equal(citePmid(kept, '总死亡率下降不再有统计学意义'), '55530171')
  assert.notEqual(citePmid(kept, '后续更新荟萃分析'), '30415629')
  assert.notEqual(citePmid(kept, '后续更新荟萃分析'), '24414552')
  assert.notEqual(citePmid(kept, '后续更新荟萃分析'), '38896587')
  assert.equal(citePmid(kept, '25000'), '30415629')
  assert.equal(citePmid(kept, '2014 年的 Cochrane'), '24414552')
})

test('an update after VITAL is not left on the 2014 Cochrane review', () => {
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const editorial = paper({
    pmid: '38896587',
    title: 'Vitamin D and the Cardiovascular System',
    publicationTypes: ['Editorial'],
    pubdate: '2024 Jun',
  })
  const narrative = paper({
    pmid: '55530182',
    title: 'Vitamin D and cardiovascular disease in adults: a narrative overview',
    publicationTypes: ['Review', 'Journal Article'],
    pubdate: '2024 Aug',
  })
  const laterMeta = paper({
    pmid: '55530181',
    title: 'Vitamin D supplementation and mortality in adults: an updated meta-analysis of randomized trials',
    publicationTypes: ['Meta-Analysis', 'Journal Article', 'Systematic Review'],
    pubdate: '2022 Mar',
  })
  const mortality = '| 降低总死亡率 | 早期荟萃分析曾提示获益，纳入 VITAL 等大型研究后，死亡率下降不再有统计学意义 | 更新后证据减弱 | [来源2]'
  const cancer = '| 降低癌症死亡 | 维生素 D3 似乎可降低死于癌症的风险，但效果很小 |'
  const signal = '在更新后的荟萃分析里，唯一还留下的一点信号是：维生素 D3 可能降低死于癌症的风险，但效果很小。'
  const banned = /纳入 VITAL 等大型研究后|死亡率下降不再有统计学意义|更新后证据减弱|似乎可降低死于癌症的风险|在更新后的荟萃分析里|还留下的一点信号|可能降低死于癌症的风险/
  const citePmid = (audited, snippet) => {
    const at = audited.body.indexOf(snippet)
    assert.ok(at >= 0, snippet)
    const n = Number(audited.body.slice(at, at + snippet.length + 80).match(/\[来源(\d+)\]/)[1])
    return audited.references[n - 1].pmid
  }
  const body = [
    '| VITAL 研究，25000 多名成年人 | 维生素 D 与鱼油均未预防主要心血管事件、癌症或过早死亡 | [来源1]',
    mortality,
    cancer,
    signal,
    '2014 年的 Cochrane 系统评价曾提示补充维生素 D 可能降低全因死亡率 [来源2]。',
  ].join('\n')

  const audited = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [vital, cochrane, editorial, narrative],
  })
  assert.doesNotMatch(audited.body, banned)
  assert.match(audited.body, /没有可核对的对应文献/)
  assert.match(audited.body, /25000\s*多名/)
  assert.equal(citePmid(audited, '25000'), '30415629')
  assert.match(audited.body, /2014 年的 Cochrane 系统评价曾提示/)
  assert.match(audited.body, /可能降低全因死亡率/)
  assert.equal(citePmid(audited, '2014 年的 Cochrane'), '24414552')
  assert.equal(audited.references.some((item) => item.pmid === '38896587'), false)
  assert.equal(audited.references.some((item) => item.pmid === '55530182'), false)

  const swapped = auditConsultAnswer({
    question: Q4,
    body: [
      'VITAL 试验没有降低主要心血管事件 [来源1]。',
      '| 更新后证据减弱 | 纳入这些大型研究后，总死亡率下降不再显著 |',
    ].join('\n'),
    candidates: [vital, cochrane, editorial, narrative],
  })
  assert.doesNotMatch(swapped.body, /更新后证据减弱|纳入这些大型研究后|总死亡率下降不再显著/)
  assert.match(swapped.body, /没有可核对的对应文献/)
  assert.equal(swapped.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(swapped.references.some((item) => item.pmid === '38896587'), false)

  const kept = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [vital, cochrane, editorial, narrative, laterMeta],
  })
  for (const snippet of ['纳入 VITAL 等大型研究后', '似乎可降低死于癌症的风险', '在更新后的荟萃分析里']) {
    assert.equal(citePmid(kept, snippet), '55530181', snippet)
  }
  assert.notEqual(citePmid(kept, '纳入 VITAL 等大型研究后'), '24414552')
  assert.notEqual(citePmid(kept, '纳入 VITAL 等大型研究后'), '30415629')
  assert.equal(citePmid(kept, '25000'), '30415629')
  assert.equal(citePmid(kept, '2014 年的 Cochrane'), '24414552')
  assert.equal(kept.references.some((item) => item.pmid === '38896587'), false)
  assert.equal(kept.references.some((item) => item.pmid === '55530182'), false)
})

test('later added large trials and a weak cancer-death signal are not left on one trial', () => {
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const editorial = paper({
    pmid: '38896587',
    title: 'Vitamin D and the Cardiovascular System',
    publicationTypes: ['Editorial'],
    pubdate: '2024 Jun',
  })
  const narrative = paper({
    pmid: '55530192',
    title: 'Vitamin D and cardiovascular disease in adults: a narrative overview',
    publicationTypes: ['Review', 'Journal Article'],
    pubdate: '2024 Aug',
  })
  const laterMeta = paper({
    pmid: '55530191',
    title: 'Vitamin D supplementation and mortality in adults: an updated meta-analysis of randomized trials',
    publicationTypes: ['Meta-Analysis', 'Journal Article', 'Systematic Review'],
    pubdate: '2022 Mar',
  })
  const banned = /后来新增多项大型随机对照试验|可能有小幅下降|证据还不够硬|但后来的试验/
  const citePmid = (audited, snippet) => {
    const at = audited.body.indexOf(snippet)
    assert.ok(at >= 0, snippet)
    const n = Number(audited.body.slice(at, at + snippet.length + 90).match(/\[来源(\d+)\]/)[1])
    return audited.references[n - 1].pmid
  }
  const body = [
    'VITAL 研究把 25000 多名男性和女性随机分到维生素 D 组 [来源1]。',
    '| 癌症死亡 | 可能有小幅下降，但效果很小，证据还不够硬 |',
    '## Cochrane 系统评价的变化',
    '2014 年 Cochrane 系统评价 最初曾提示补充维生素 D 可能降低死亡率 [来源2]，但后来新增多项大型随机对照试验后 [来源1]',
  ].join('\n')

  const audited = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [vital, cochrane, editorial, narrative],
  })
  assert.doesNotMatch(audited.body, banned)
  assert.match(audited.body, /没有可核对的对应文献/)
  assert.match(audited.body, /25000\s*多名/)
  assert.equal(citePmid(audited, '25000'), '30415629')
  assert.match(audited.body, /最初曾提示/)
  assert.match(audited.body, /可能降低死亡率/)
  assert.equal(citePmid(audited, '最初曾提示'), '24414552')
  assert.equal(audited.references.some((item) => item.pmid === '38896587'), false)
  assert.equal(audited.references.some((item) => item.pmid === '55530192'), false)

  const swapped = auditConsultAnswer({
    question: Q4,
    body: [
      'VITAL 试验没有降低主要心血管事件 [来源1]。',
      '| 可能有小幅下降，但效果很小，证据还不够硬 | 癌症死亡 |',
    ].join('\n'),
    candidates: [vital, cochrane, editorial],
  })
  assert.doesNotMatch(swapped.body, /可能有小幅下降|证据还不够硬/)
  assert.match(swapped.body, /没有可核对的对应文献/)
  assert.equal(swapped.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(swapped.references.some((item) => item.pmid === '30415629'), true)

  const inherited = auditConsultAnswer({
    question: Q4,
    body: [
      '## Cochrane 系统评价的变化',
      '2014 年 Cochrane 系统评价最初曾提示补充维生素 D 可能降低死亡率 [来源2]，但后来的试验 [来源1]',
    ].join('\n'),
    candidates: [vital, cochrane, narrative],
  })
  assert.doesNotMatch(inherited.body, /但后来的试验/)
  assert.match(inherited.body, /没有可核对的对应文献/)
  assert.match(inherited.body, /最初曾提示/)
  assert.equal(citePmid(inherited, '最初曾提示'), '24414552')
  assert.equal(inherited.references.some((item) => item.pmid === '55530192'), false)
  assert.equal(inherited.references.some((item) => item.pmid === '30415629'), false)

  const kept = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [vital, cochrane, editorial, narrative, laterMeta],
  })
  assert.equal(citePmid(kept, '后来新增多项大型随机对照试验'), '55530191')
  assert.equal(citePmid(kept, '可能有小幅下降'), '55530191')
  assert.notEqual(citePmid(kept, '后来新增多项大型随机对照试验'), '30415629')
  assert.notEqual(citePmid(kept, '后来新增多项大型随机对照试验'), '24414552')
  assert.equal(citePmid(kept, '25000'), '30415629')
  assert.equal(citePmid(kept, '最初曾提示'), '24414552')
  assert.equal(kept.references.some((item) => item.pmid === '38896587'), false)
  assert.equal(kept.references.some((item) => item.pmid === '55530192'), false)
})

test('a changed conclusion after large trials and a small leftover signal are not left on one trial', () => {
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const editorial = paper({
    pmid: '38896587',
    title: 'Vitamin D and the Cardiovascular System',
    publicationTypes: ['Editorial'],
    pubdate: '2024 Jun',
  })
  const narrative = paper({
    pmid: '55530202',
    title: 'Vitamin D and cardiovascular disease in adults: a narrative overview',
    publicationTypes: ['Review', 'Journal Article'],
    pubdate: '2024 Aug',
  })
  const laterMeta = paper({
    pmid: '55530201',
    title: 'Vitamin D supplementation and mortality in adults: an updated meta-analysis of randomized trials',
    publicationTypes: ['Meta-Analysis', 'Journal Article', 'Systematic Review'],
    pubdate: '2022 Mar',
  })
  const banned = /很小的获益信号|不足以改变总体结论|更新方向|很小的下降信号|效应量有限|随着 VITAL 等大型随机试验加入|结论已经改变|全因死亡获益不再成立/
  const citePmid = (audited, snippet) => {
    const at = audited.body.indexOf(snippet)
    assert.ok(at >= 0, snippet)
    const n = Number(audited.body.slice(at, at + snippet.length + 100).match(/\[来源(\d+)\]/)[1])
    return audited.references[n - 1].pmid
  }
  const body = [
    '癌症死亡方向有一个很小的获益信号，但不足以改变总体结论。',
    'VITAL 研究把 25000 多名男性和女性随机分到维生素 D 组 [来源1]。',
    '| 癌症死亡 | 更新方向 | 维生素 D3 似乎有很小的下降信号，效应量有限 |',
    '2014 年 Cochrane 曾提示可能延长寿命 [来源2]，随着 VITAL 等大型随机试验加入，结论已经改变：全因死亡获益不再成立 [来源1]。',
  ].join('\n')

  const audited = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [vital, cochrane, editorial, narrative],
  })
  assert.doesNotMatch(audited.body, banned)
  assert.match(audited.body, /没有可核对的对应文献/)
  assert.match(audited.body, /25000\s*多名/)
  assert.equal(citePmid(audited, '25000'), '30415629')
  assert.match(audited.body, /曾提示可能延长寿命/)
  assert.equal(citePmid(audited, '曾提示可能延长寿命'), '24414552')
  assert.equal(audited.references.some((item) => item.pmid === '38896587'), false)
  assert.equal(audited.references.some((item) => item.pmid === '55530202'), false)

  const swapped = auditConsultAnswer({
    question: Q4,
    body: [
      'VITAL 试验没有降低主要心血管事件 [来源1]。',
      '| 维生素 D3 似乎有很小的下降信号，效应量有限 | 更新方向 |',
    ].join('\n'),
    candidates: [vital, cochrane, editorial, narrative],
  })
  assert.doesNotMatch(swapped.body, /很小的下降信号|效应量有限|更新方向/)
  assert.match(swapped.body, /没有可核对的对应文献/)
  assert.equal(swapped.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(swapped.references.some((item) => item.pmid === '38896587'), false)

  const cutoff = auditConsultAnswer({
    question: Q4,
    body: [
      '## Cochrane 系统评价的变化',
      '2014 年 Cochrane 曾提示可能延长寿命 [来源2]，随着大型随机试验加入 [来源1]',
    ].join('\n'),
    candidates: [vital, cochrane, narrative],
  })
  assert.doesNotMatch(cutoff.body, /随着大型随机试验加入/)
  assert.match(cutoff.body, /没有可核对的对应文献/)
  assert.match(cutoff.body, /曾提示可能延长寿命/)
  assert.equal(citePmid(cutoff, '曾提示可能延长寿命'), '24414552')
  assert.equal(cutoff.references.some((item) => item.pmid === '30415629'), false)
  assert.equal(cutoff.references.some((item) => item.pmid === '55530202'), false)

  const kept = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [vital, cochrane, editorial, narrative, laterMeta],
  })
  for (const snippet of ['很小的获益信号', '很小的下降信号', '随着 VITAL 等大型随机试验加入']) {
    assert.equal(citePmid(kept, snippet), '55530201', snippet)
  }
  assert.notEqual(citePmid(kept, '随着 VITAL 等大型随机试验加入'), '30415629')
  assert.notEqual(citePmid(kept, '随着 VITAL 等大型随机试验加入'), '24414552')
  assert.equal(citePmid(kept, '25000'), '30415629')
  assert.equal(citePmid(kept, '曾提示可能延长寿命'), '24414552')
  assert.equal(kept.references.some((item) => item.pmid === '38896587'), false)
  assert.equal(kept.references.some((item) => item.pmid === '55530202'), false)
})

test('a residual cancer-death opening is removed unless a post-2019 review supports it', () => {
  const dhealth = paper({
    pmid: '37380191',
    title: 'Vitamin D supplementation and major cardiovascular events: D-Health randomised controlled trial',
    journal: 'BMJ',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial'],
    pubdate: '2023 Jun 28',
  })
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    journal: 'N Engl J Med',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const fracture = paper({
    pmid: '24729336',
    title: 'Vitamin D and vitamin D analogues for preventing fractures in post-menopausal women and older men',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Apr 14',
    kind: 'cochrane',
  })
  const editorial = paper({
    pmid: '55530312',
    title: 'Vitamin D and the Cardiovascular System',
    publicationTypes: ['Editorial'],
    pubdate: '2024 Jun',
  })
  const narrative = paper({
    pmid: '55530313',
    title: 'Vitamin D and cardiovascular disease in adults: a narrative overview',
    publicationTypes: ['Review', 'Journal Article'],
    pubdate: '2024 Aug',
  })
  const laterMeta = paper({
    pmid: '55530311',
    title: 'Vitamin D supplementation and cancer mortality in adults: an updated meta-analysis of randomized trials',
    publicationTypes: ['Meta-Analysis', 'Journal Article', 'Systematic Review'],
    pubdate: '2024 Mar',
  })
  const citePmid = (audited, snippet) => {
    const at = audited.body.indexOf(snippet)
    assert.ok(at >= 0, snippet)
    const matched = audited.body.slice(at, at + snippet.length + 180).match(/\[来源(\d+)\]/)
    assert.ok(matched, snippet)
    return audited.references[Number(matched[1]) - 1].pmid
  }
  const opening = '你这个问题，我先把结论说在前面：**健康成年人、尤其没有维生素 D 缺乏的人，现有大型随机试验不支持常规补维生素 D 来降低心血管病或癌症发生风险**。唯一还留着的口子是：维生素 D3 可能小幅降低癌症死亡风险，但效应小，不能等同于“预防癌症”。'
  const body = [
    opening,
    '唯一还留着的口子是，维生素 D3 可能小幅降低癌症死亡风险，但效应小，不能等同于“预防癌症”。',
    '维生素 D3 可能小幅降低癌症死亡风险，但效应小。',
    'NEJM 报告里唯一还留着的口子是：维生素 D3 可能小幅降低癌症死亡风险，但效应小。',
    '| 维生素 D3 可能小幅降低癌症死亡风险，但效应小 | 癌症死亡 |',
    '| 癌症死亡 | 还留着的口子 | 维生素 D3 可能小幅降低癌症死亡风险，但效应小 |',
    'VITAL 研究没有看到维生素 D 小幅降低癌症死亡风险 [来源2]。',
  ].join('\n')
  const earlyPool = [dhealth, vital, cochrane, fracture, editorial, narrative]
  const banned = /还留着的口子|可能小幅降低癌症死亡|但效应小|不能等同于“预防癌症”/

  const audited = auditConsultAnswer({
    question: Q4,
    body,
    candidates: earlyPool,
  })
  assert.doesNotMatch(audited.body, banned)
  assert.match(audited.body, /没有可核对的对应文献/)
  assert.match(audited.body, /不支持常规补维生素 D/)
  assert.match(audited.body, /没有看到维生素 D 小幅降低癌症死亡风险/)
  assert.equal(citePmid(audited, '没有看到维生素 D 小幅降低癌症死亡风险'), '30415629')
  assert.equal(audited.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(audited.references.some((item) => item.pmid === '24729336'), false)
  assert.equal(audited.references.some((item) => item.pmid === '55530312'), false)
  assert.equal(audited.references.some((item) => item.pmid === '55530313'), false)
  assert.equal(audited.references.some((item) => item.pmid === '55530311'), false)

  const citedEarly = auditConsultAnswer({
    question: Q4,
    body: [
      'VITAL 纳入约 25000 名成年人 [来源1]。',
      '唯一还留着的口子是：维生素 D3 可能小幅降低癌症死亡风险，但效应小 [来源2]。',
    ].join('\n'),
    candidates: [vital, cochrane, narrative, editorial],
  })
  assert.doesNotMatch(citedEarly.body, /还留着的口子|可能小幅降低癌症死亡|但效应小/)
  assert.match(citedEarly.body, /没有可核对的对应文献/)
  assert.match(citedEarly.body, /25000/)
  assert.equal(citePmid(citedEarly, '25000'), '30415629')
  assert.equal(citedEarly.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(citedEarly.references.some((item) => item.pmid === '55530313'), false)

  const historical = auditConsultAnswer({
    question: Q4,
    body: [
      'VITAL 纳入约 25000 名成年人 [来源1]。',
      '2014 年 Cochrane 系统评价曾提示维生素 D3 可能小幅降低癌症死亡风险，但效应小 [来源2]。',
    ].join('\n'),
    candidates: [vital, cochrane, narrative],
  })
  assert.match(historical.body, /曾提示维生素 D3 可能小幅降低癌症死亡风险，但效应小/)
  assert.equal(citePmid(historical, '曾提示维生素 D3'), '24414552')
  assert.equal(citePmid(historical, '25000'), '30415629')
  assert.notEqual(citePmid(historical, '曾提示维生素 D3'), '30415629')
  assert.equal(historical.references.some((item) => item.pmid === '55530313'), false)

  const kept = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [...earlyPool, laterMeta],
  })
  for (const snippet of ['还留着的口子', 'NEJM 报告里', '维生素 D3 可能小幅降低癌症死亡风险，但效应小']) {
    assert.equal(citePmid(kept, snippet), '55530311', snippet)
    assert.notEqual(citePmid(kept, snippet), '30415629', snippet)
    assert.notEqual(citePmid(kept, snippet), '24414552', snippet)
    assert.notEqual(citePmid(kept, snippet), '37380191', snippet)
  }
  assert.equal(citePmid(kept, '没有看到维生素 D 小幅降低癌症死亡风险'), '30415629')
  assert.match(kept.body, /不支持常规补维生素 D/)
  assert.equal(kept.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(kept.references.some((item) => item.pmid === '24729336'), false)
  assert.equal(kept.references.some((item) => item.pmid === '55530312'), false)
  assert.equal(kept.references.some((item) => item.pmid === '55530313'), false)
  const benefitLines = kept.body.split('\n').filter((line) => /可能小幅降低癌症死亡风险，但效应小/.test(line))
  assert.ok(benefitLines.length >= 4)
  for (const line of benefitLines) {
    assert.match(line, /\[来源\d+\]/)
    assert.equal(citePmid({ body: line, references: kept.references }, '可能小幅降低癌症死亡'), '55530311')
  }
})

test('near-synonym residual cancer-death wording is rewritten with the whole sentence', () => {
  const dhealth = paper({
    pmid: '37380191',
    title: 'Vitamin D supplementation and major cardiovascular events: D-Health randomised controlled trial',
    journal: 'BMJ',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial'],
    pubdate: '2023 Jun 28',
  })
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    journal: 'N Engl J Med',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const fracture = paper({
    pmid: '24729336',
    title: 'Vitamin D and vitamin D analogues for preventing fractures in post-menopausal women and older men',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Apr 14',
    kind: 'cochrane',
  })
  const editorial = paper({
    pmid: '55530332',
    title: 'Vitamin D and the Cardiovascular System',
    publicationTypes: ['Editorial'],
    pubdate: '2024 Jun',
  })
  const narrative = paper({
    pmid: '55530333',
    title: 'Vitamin D and cardiovascular disease in adults: a narrative overview',
    publicationTypes: ['Review', 'Journal Article'],
    pubdate: '2024 Aug',
  })
  const laterMeta = paper({
    pmid: '55530331',
    title: 'Vitamin D supplementation and cancer mortality in adults: an updated meta-analysis of randomized trials',
    publicationTypes: ['Meta-Analysis', 'Journal Article', 'Systematic Review'],
    pubdate: '2024 Mar',
  })
  const citePmid = (audited, snippet) => {
    const at = audited.body.indexOf(snippet)
    assert.ok(at >= 0, snippet)
    const matched = audited.body.slice(at, at + snippet.length + 220).match(/\[来源(\d+)\]/)
    assert.ok(matched, snippet)
    return audited.references[Number(matched[1]) - 1].pmid
  }
  const body = [
    '对不缺维生素 D 的健康成年人，目前大型随机对照试验不支持靠补充维生素 D 来降低心血管疾病或癌症风险。',
    'VITAL 纳入约 25000 名成年人 [来源1]。',
    'VITAL 研究没有看到维生素 D 可能降低癌症死亡的弱信号 [来源1]。',
    '2014 年 Cochrane 系统评价曾提示获益幅度太小 [来源2]。',
    '## 唯一还需要说清的“尾巴”',
    '也就是说，它不是“完全没作用”，而是**目前看到的获益幅度太小、证据强度不够，不能作为健康人群常规预防癌症或心血管病的理由。**',
    '补充后的获益幅度较小，证据还不够把它当成预防手段。',
    '不要因为看到“可能降低癌症死亡”的弱信号，就自行用高剂量维生素 D。',
    '文献里那条可能降低癌症死亡的弱信号，不能当成补充理由。',
    '后来的综述提示维生素 D 可能降低癌症死亡，而且这个信号不足以把“健康成年人常规补充维生素 D 防癌”变成推荐。',
    '唯一还留着的口子是维生素 D3 可能小幅降低癌症死亡风险，而且这个信号不足以把“健康成年人常规补充维生素 D 防癌”变成推荐。',
    '| 不是完全没作用 | 获益幅度较小 |',
  ].join('\n')
  const earlyPool = [vital, cochrane, fracture, dhealth, editorial, narrative]
  const banned = /说清的“尾巴”|完全没作用|目前看到的获益幅度太小|获益幅度较小|“可能降低癌症死亡”的弱信号|文献里那条可能降低癌症死亡的弱信号|这个信号不足以|还留着的口子|可能小幅降低癌症死亡|就自行用高剂量|不转述这些发现。，/

  const audited = auditConsultAnswer({
    question: Q4,
    body,
    candidates: earlyPool,
  })
  const text = formatAuditedConsultText(audited)
  assert.doesNotMatch(audited.body, banned)
  assert.doesNotMatch(audited.body, /发现。\*\*/)
  assert.doesNotMatch(text, banned)
  assert.match(audited.body, /没有可核对的对应文献/)
  assert.match(audited.body, /不支持靠补充维生素 D 来降低心血管疾病或癌症风险/)
  assert.match(audited.body, /没有看到维生素 D 可能降低癌症死亡的弱信号/)
  assert.match(audited.body, /曾提示获益幅度太小/)
  assert.match(text, /未知/)
  assert.equal(citePmid(audited, '25000'), '30415629')
  assert.equal(citePmid(audited, '没有看到维生素 D 可能降低癌症死亡的弱信号'), '30415629')
  assert.equal(citePmid(audited, '曾提示获益幅度太小'), '24414552')
  assert.equal(audited.references.some((item) => item.pmid === '24729336'), false)
  assert.equal(audited.references.some((item) => item.pmid === '37380191'), false)
  assert.equal(audited.references.some((item) => item.pmid === '55530332'), false)
  assert.equal(audited.references.some((item) => item.pmid === '55530333'), false)
  assert.equal(audited.references.some((item) => item.pmid === '55530331'), false)

  const kept = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [...earlyPool, laterMeta],
  })
  const keptText = formatAuditedConsultText(kept)
  for (const snippet of [
    '唯一还需要说清的“尾巴”',
    '不是“完全没作用”',
    '目前看到的获益幅度太小',
    '补充后的获益幅度较小',
    '“可能降低癌症死亡”的弱信号',
    '文献里那条可能降低癌症死亡的弱信号',
    '这个信号不足以把“健康成年人常规补充维生素 D 防癌”变成推荐',
    '还留着的口子',
  ]) {
    assert.equal(citePmid(kept, snippet), '55530331', snippet)
    assert.notEqual(citePmid(kept, snippet), '30415629', snippet)
    assert.notEqual(citePmid(kept, snippet), '24414552', snippet)
    assert.notEqual(citePmid(kept, snippet), '37380191', snippet)
  }
  assert.doesNotMatch(kept.body, /不转述这些发现。，/)
  assert.doesNotMatch(keptText, /不转述这些发现。，/)
  assert.equal(citePmid(kept, '25000'), '30415629')
  assert.equal(citePmid(kept, '没有看到维生素 D 可能降低癌症死亡的弱信号'), '30415629')
  assert.equal(citePmid(kept, '曾提示获益幅度太小'), '24414552')
  assert.equal(kept.references.some((item) => item.pmid === '55530332'), false)
  assert.equal(kept.references.some((item) => item.pmid === '55530333'), false)
  assert.equal(kept.references.find((item) => item.pmid === '55530331').evidenceType, '系统综述')
})

test('Q4 binds a VITAL eGFR row to the subgroup paper and does not leave both endpoints on D-Health alone', () => {
  const dhealth = paper({
    pmid: '37380191',
    title: 'Vitamin D supplementation and major cardiovascular events: D-Health randomised controlled trial',
    journal: 'BMJ',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial'],
    pubdate: '2023 Jun 28',
  })
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    journal: 'N Engl J Med',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const egfr = paper({
    pmid: '36591342',
    title: 'Effects of Vitamin D(3) Supplementation on Cardiovascular and Cancer Outcomes by eGFR in VITAL',
    journal: 'Kidney360',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial'],
    pubdate: '2022 Dec 29',
  })
  const pmidsOnLine = (audited, snippet) => {
    const line = audited.body.split('\n').find((item) => item.includes(snippet))
    assert.ok(line, snippet)
    return [...line.matchAll(/\[来源(\d+)\]/g)].map((match) => {
      const record = audited.references[Number(match[1]) - 1]
      assert.ok(record, `${snippet} [来源${match[1]}]`)
      return record.pmid
    })
  }
  const body = [
    '你问到的这个问题，目前大型随机试验的结论相当一致：**在一般健康成年人中，单纯为了降低心血管疾病或癌症风险而常规补充维生素 D，主要临床试验没有看到明确的疾病事件下降**。',
    '## 大型试验怎么看 [来源1]',
    '| 证据 | 它主要回答什么 | 对心血管/癌症的结论 |',
    '|---|---|---|',
    '| VITAL 试验 | 一般中老年成人每日补充维生素 D₃ 与安慰剂比较 | 侵袭性癌症、主要心血管事件均未见显著降低 | [来源2]',
    '| D-Health 试验 | 社区成年人补充维生素 D 的主要心血管事件 | 主要心血管事件未见显著下降 | [来源1]',
    '| VITAL 按 eGFR 分层 | 不同肾功能水平下补充维生素 D 的心血管与癌症结局 | 即使按基线肾功能分层，也没有看到明确获益 | [来源2]',
    '| Cochrane 2014 系统评价 | 成人总死亡率，而非专门的心血管或癌症事件 | 提示维生素 D₃ 可能对总死亡率有较早的弱信号，但这不能直接等同为防癌或防心血管事件 | [来源3]',
    '- **证据支持的是：无明显获益。** 大型随机对照试验以主要心血管事件和侵袭性癌症作为终点时，没有观察到补充维生素 D 带来显著下降 [来源1]。',
    '- **肾功能分层后也一样。** 没有因为某些人基线肾功能略差，就出现额外的心血管或癌症保护效应 [来源4]。',
    '- **总死亡率信号不能偷换概念。** 较早的系统评价看到的是成人总死亡率层面的可能信号，但其终点不是心血管事件或癌症发生率本身，不能当作“补维生素 D 可以防癌、防心血管病”的强证据 [来源3]。',
  ].join('\n')
  const audited = auditConsultAnswer({
    question: Q4,
    body,
    candidates: [dhealth, vital, cochrane, egfr],
  })
  assert.match(audited.body, /主要临床试验没有看到明确的疾病事件下降/)
  assert.match(audited.body, /大型试验怎么看/)
  assert.deepEqual(pmidsOnLine(audited, 'VITAL 试验'), ['30415629'])
  assert.deepEqual(pmidsOnLine(audited, 'D-Health 试验'), ['37380191'])
  assert.deepEqual(pmidsOnLine(audited, 'eGFR'), ['36591342'])
  assert.equal(pmidsOnLine(audited, 'eGFR').includes('30415629'), false)
  assert.deepEqual(pmidsOnLine(audited, '弱信号'), ['24414552'])
  assert.match(audited.body, /总死亡率有较早的弱信号/)
  assert.deepEqual(pmidsOnLine(audited, '终点不是'), ['24414552'])
  assert.deepEqual(pmidsOnLine(audited, '基线肾功能'), ['36591342'])
  const limit = pmidsOnLine(audited, '作为终点')
  assert.deepEqual(limit, ['37380191', '30415629'])
  assert.match(audited.body, /主要心血管事件和侵袭性癌症作为终点/)
  assert.equal(audited.references.some((item) => item.pmid === '36591342'), true)

  const missingSubgroup = auditConsultAnswer({
    question: Q4,
    body: [
      '| VITAL 试验 | 一般中老年成人每日补充维生素 D₃ 与安慰剂比较 | 侵袭性癌症、主要心血管事件均未见显著降低 | [来源1]',
      '| VITAL 按 eGFR 分层 | 不同肾功能水平下补充维生素 D 的心血管与癌症结局 | 即使按基线肾功能分层，也没有看到明确获益 | [来源1]',
    ].join('\n'),
    candidates: [vital],
  })
  assert.deepEqual(pmidsOnLine(missingSubgroup, 'VITAL 试验'), ['30415629'])
  assert.equal(missingSubgroup.references.some((item) => item.pmid === '36591342'), false)
  assert.doesNotMatch(missingSubgroup.body, /36591342/)
  for (const line of missingSubgroup.body.split('\n')) {
    if (!/eGFR|肾功能分层|不同肾功能/.test(line)) continue
    const ids = [...line.matchAll(/\[来源(\d+)\]/g)].map((match) => missingSubgroup.references[Number(match[1]) - 1]?.pmid)
    assert.equal(ids.includes('30415629'), false, line)
  }

  const narrowed = auditConsultAnswer({
    question: Q4,
    body: '大型随机对照试验以主要心血管事件和侵袭性癌症作为终点时，没有观察到补充维生素 D 带来显著下降 [来源1]。',
    candidates: [dhealth, cochrane],
  })
  assert.match(narrowed.body, /以主要心血管事件作为终点/)
  assert.doesNotMatch(narrowed.body, /侵袭性癌症|癌症/)
  assert.deepEqual(pmidsOnLine(narrowed, '主要心血管事件'), ['37380191'])
  assert.equal(narrowed.references.some((item) => item.pmid === '30415629' || item.pmid === '36591342'), false)

  const subgroupFillsCancer = auditConsultAnswer({
    question: Q4,
    body: '大型随机对照试验以主要心血管事件和侵袭性癌症作为终点时，没有观察到补充维生素 D 带来显著下降 [来源1]。',
    candidates: [dhealth, egfr],
  })
  assert.deepEqual(pmidsOnLine(subgroupFillsCancer, '作为终点'), ['37380191', '36591342'])
  assert.match(subgroupFillsCancer.body, /侵袭性癌症/)
  assert.equal(subgroupFillsCancer.references.some((item) => item.pmid === '30415629'), false)
})

test('Q4 opening covers 心血管病 and cancer, and an uncited sentence stays untouched', () => {
  const dhealth = paper({
    pmid: '37380191',
    title: 'Vitamin D supplementation and major cardiovascular events: D-Health randomised controlled trial',
    journal: 'BMJ',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial'],
    pubdate: '2023 Jun 28',
  })
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    journal: 'N Engl J Med',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const egfr = paper({
    pmid: '36591342',
    title: 'Effects of Vitamin D(3) Supplementation on Cardiovascular and Cancer Outcomes by eGFR in VITAL',
    journal: 'Kidney360',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial'],
    pubdate: '2022 Dec 29',
  })
  const pmidsOnLine = (audited, snippet) => {
    const line = audited.body.split('\n').find((item) => item.includes(snippet))
    assert.ok(line, snippet)
    return [...line.matchAll(/\[来源(\d+)\]/g)].map((match) => {
      const record = audited.references[Number(match[1]) - 1]
      assert.ok(record, `${snippet} [来源${match[1]}]`)
      return record.pmid
    })
  }
  const restatement = '你问的是：健康成年人补维生素 D，能不能降低心血管疾病或癌症风险。'
  const opening = '我先把循证结论说在前面：从现有大型随机对照试验看，**不能把维生素 D 当成健康成年人常规预防心血管病或癌症的手段**，主要终点上没有看到明确获益 [来源1]。'
  const pr42 = '你问到的这个问题，目前大型随机试验的结论相当一致：**在一般健康成年人中，单纯为了降低心血管疾病或癌症风险而常规补充维生素 D，主要临床试验没有看到明确的疾病事件下降**。'
  const audited = auditConsultAnswer({
    question: Q4,
    body: [
      restatement + opening,
      '| D-Health 大型随机对照试验 | 主要心血管事件 | 未显示补充维生素 D 能显著降低主要心血管事件风险 | [来源1]',
      '| VITAL 大型随机对照试验 | 心血管事件与总体侵袭性癌症 | 未显示显著降低主要心血管事件或总体癌症发生率 | [来源2]',
    ].join('\n'),
    candidates: [dhealth, vital, cochrane, egfr],
  })
  assert.ok(audited.body.startsWith(restatement))
  assert.equal(audited.body.slice(0, restatement.length), restatement)
  assert.match(audited.body, /常规预防心血管病或癌症的手段/)
  assert.deepEqual(pmidsOnLine(audited, '常规预防心血管病或癌症'), ['37380191', '30415629'])
  assert.equal(pmidsOnLine(audited, '常规预防心血管病或癌症').includes('36591342'), false)
  assert.deepEqual(pmidsOnLine(audited, 'D-Health 大型随机对照试验'), ['37380191'])
  assert.deepEqual(pmidsOnLine(audited, 'VITAL 大型随机对照试验'), ['30415629'])
  assert.match(audited.body, /心血管事件与总体侵袭性癌症/)

  const citedQuestion = auditConsultAnswer({
    question: Q4,
    body: '你问的是：健康成年人补维生素 D，能不能降低心血管疾病或癌症风险 [来源1]。',
    candidates: [dhealth, vital],
  })
  assert.match(citedQuestion.body, /能不能降低心血管疾病或癌症风险/)
  assert.deepEqual(pmidsOnLine(citedQuestion, '能不能降低'), ['37380191'])

  for (const candidates of [[dhealth, vital, cochrane, egfr], [dhealth]]) {
    const untouched = auditConsultAnswer({ question: Q4, body: pr42, candidates })
    const line = untouched.body.split('\n').find((item) => item.includes('主要临床试验没有看到'))
    assert.equal(line, pr42)
    assert.doesNotMatch(line, /\[来源/)
  }

  const narrowed = auditConsultAnswer({
    question: Q4,
    body: opening,
    candidates: [dhealth, cochrane],
  })
  assert.match(narrowed.body, /常规预防心血管病的手段/)
  assert.doesNotMatch(narrowed.body, /癌症/)
  assert.deepEqual(pmidsOnLine(narrowed, '常规预防心血管病'), ['37380191'])
  assert.equal(narrowed.references.some((item) => item.pmid === '30415629'), false)

  const cancerDeath = auditConsultAnswer({
    question: Q4,
    body: '从现有大型随机对照试验看，不能把维生素 D 当成预防心血管病或癌症死亡的手段，主要终点上没有看到明确获益 [来源1]。',
    candidates: [dhealth, vital],
  })
  assert.match(cancerDeath.body, /心血管病或癌症死亡/)
  assert.deepEqual(pmidsOnLine(cancerDeath, '癌症死亡'), ['37380191'])
})

test('不等于完全没作用 is removed unless a later review is already in the pool', () => {
  const dhealth = paper({
    pmid: '37380191',
    title: 'Vitamin D supplementation and major cardiovascular events: D-Health randomised controlled trial',
    journal: 'BMJ',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial'],
    pubdate: '2023 Jun 28',
  })
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    journal: 'N Engl J Med',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const earlyMeta = paper({
    pmid: '55530340',
    title: 'Vitamin D supplementation and cancer mortality in adults: an updated meta-analysis of randomized trials',
    publicationTypes: ['Meta-Analysis', 'Journal Article', 'Systematic Review'],
    pubdate: '2020 Mar',
  })
  const narrative = paper({
    pmid: '55530333',
    title: 'Vitamin D and cardiovascular disease in adults: a narrative overview',
    publicationTypes: ['Review', 'Journal Article'],
    pubdate: '2024 Aug',
  })
  const editorial = paper({
    pmid: '55530332',
    title: 'Vitamin D and the Cardiovascular System',
    publicationTypes: ['Editorial'],
    pubdate: '2024 Jun',
  })
  const laterMeta = paper({
    pmid: '55530341',
    title: 'Vitamin D supplementation and cancer and cardiovascular outcomes in adults: an updated meta-analysis of randomized trials',
    publicationTypes: ['Meta-Analysis', 'Journal Article', 'Systematic Review'],
    pubdate: '2024 Mar',
  })
  const sentence = '这里的“未显示显著降低”不等于“完全没作用”，而是说：在健康成年人中，目前大型试验没有形成可以推广的一级预防建议 [来源1]。'
  const citePmid = (audited, snippet) => {
    const at = audited.body.indexOf(snippet)
    assert.ok(at >= 0, snippet)
    const matched = audited.body.slice(at, at + snippet.length + 160).match(/\[来源(\d+)\]/)
    assert.ok(matched, snippet)
    return audited.references[Number(matched[1]) - 1].pmid
  }
  const earlyPool = [dhealth, vital, cochrane, earlyMeta, narrative, editorial]
  const removed = auditConsultAnswer({
    question: Q4,
    body: sentence,
    candidates: earlyPool,
  })
  assert.doesNotMatch(removed.body, /完全没作用|不等于/)
  assert.doesNotMatch(removed.body, /不转述这些发现/)
  assert.match(removed.body, /这里的“未显示显著降低”，而是说：在健康成年人中，目前大型试验没有形成可以推广的一级预防建议/)
  assert.equal(citePmid(removed, '目前大型试验没有形成可以推广的一级预防建议'), '37380191')
  assert.equal(removed.references.some((item) => item.pmid === '24414552'), false)
  assert.equal(removed.references.some((item) => item.pmid === '55530340'), false)
  assert.equal(removed.references.some((item) => item.pmid === '55530333'), false)
  assert.equal(removed.references.some((item) => item.pmid === '55530332'), false)

  const quoted = auditConsultAnswer({
    question: Q4,
    body: '这里的“未显示显著降低”不等于「完全没作用」，而是说：在健康成年人中，目前大型试验没有形成可以推广的一级预防建议 [来源1]。',
    candidates: earlyPool,
  })
  assert.doesNotMatch(quoted.body, /完全没作用/)
  assert.match(quoted.body, /目前大型试验没有形成可以推广的一级预防建议/)
  assert.equal(citePmid(quoted, '一级预防建议'), '37380191')

  const kept = auditConsultAnswer({
    question: Q4,
    body: sentence,
    candidates: [...earlyPool, laterMeta],
  })
  assert.match(kept.body, /不等于“完全没作用”/)
  assert.match(kept.body, /目前大型试验没有形成可以推广的一级预防建议/)
  assert.equal(citePmid(kept, '不等于“完全没作用”'), '55530341')
  assert.notEqual(citePmid(kept, '一级预防建议'), '37380191')
  assert.notEqual(citePmid(kept, '一级预防建议'), '24414552')
  assert.notEqual(citePmid(kept, '一级预防建议'), '55530340')
  assert.equal(kept.references.find((item) => item.pmid === '55530341').evidenceType, '系统综述')
})

test('dual-endpoint and 不等于 rules apply to other wording and other questions', () => {
  const dhealth = paper({
    pmid: '37380191',
    title: 'Vitamin D supplementation and major cardiovascular events: D-Health randomised controlled trial',
    journal: 'BMJ',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial'],
    pubdate: '2023 Jun 28',
  })
  const vital = paper({
    pmid: '30415629',
    title: 'Vitamin D Supplements and Prevention of Cancer and Cardiovascular Disease',
    journal: 'N Engl J Med',
    publicationTypes: ['Journal Article', 'Randomized Controlled Trial', 'Multicenter Study'],
    pubdate: '2019 Jan 3',
  })
  const cochrane = paper({
    pmid: '24414552',
    title: 'Vitamin D supplementation for prevention of mortality in adults',
    publicationTypes: ['Journal Article', 'Meta-Analysis', 'Systematic Review'],
    pubdate: '2014 Jan 10',
    kind: 'cochrane',
  })
  const laterMeta = paper({
    pmid: '55530341',
    title: 'Vitamin D supplementation and cancer and cardiovascular outcomes in adults: an updated meta-analysis of randomized trials',
    publicationTypes: ['Meta-Analysis', 'Journal Article', 'Systematic Review'],
    pubdate: '2024 Mar',
  })
  const question = '中老年人群额外补充维生素 D，心血管和癌症结局有哪些试验证据？'
  assert.notEqual(question, Q4)
  const pmidsOnLine = (audited, snippet) => {
    const line = audited.body.split('\n').find((item) => item.includes(snippet))
    assert.ok(line, snippet)
    return [...line.matchAll(/\[来源(\d+)\]/g)].map((match) => audited.references[Number(match[1]) - 1].pmid)
  }
  const both = '随机对照试验把心血管疾病和侵袭性癌症并列观察，主要终点均未下降 [来源1]。'
  const covered = auditConsultAnswer({
    question,
    body: both,
    candidates: [dhealth, vital, cochrane],
  })
  assert.match(covered.body, /心血管疾病和侵袭性癌症/)
  assert.deepEqual(pmidsOnLine(covered, '并列观察'), ['37380191', '30415629'])

  const narrowed = auditConsultAnswer({
    question,
    body: both,
    candidates: [dhealth, cochrane],
  })
  assert.match(narrowed.body, /心血管疾病/)
  assert.doesNotMatch(narrowed.body, /侵袭性癌症|癌症/)
  assert.deepEqual(pmidsOnLine(narrowed, '心血管疾病'), ['37380191'])
  assert.equal(narrowed.references.some((item) => item.pmid === '30415629'), false)

  const uncited = '单就目前读到的试验而言，心血管疾病或癌症风险都没有看到明确下降。'
  for (const candidates of [[dhealth, vital], [dhealth]]) {
    const untouched = auditConsultAnswer({ question, body: uncited, candidates })
    const line = untouched.body.split('\n').find((item) => item.includes('没有看到明确下降'))
    assert.equal(line, uncited)
    assert.doesNotMatch(line, /\[来源/)
  }

  const restatement = '你的问题是：主要终点要不要同时纳入心血管疾病和癌症 [来源1]。'
  const asked = auditConsultAnswer({
    question,
    body: restatement,
    candidates: [dhealth, vital],
  })
  assert.match(asked.body, /主要终点要不要同时纳入心血管疾病和癌症/)
  assert.deepEqual(pmidsOnLine(asked, '要不要同时纳入'), ['37380191'])

  const residual = '把没有统计学差异说成不等于“完全没作用”会说过头，后续仍应维持目前不能外推成普遍建议这一限度 [来源1]。'
  const removed = auditConsultAnswer({
    question,
    body: residual,
    candidates: [dhealth, vital, cochrane],
  })
  assert.doesNotMatch(removed.body, /完全没作用|不等于/)
  assert.doesNotMatch(removed.body, /不转述这些发现/)
  assert.match(removed.body, /把没有统计学差异说成会说过头，后续仍应维持目前不能外推成普遍建议这一限度/)
  assert.equal(pmidsOnLine(removed, '不能外推成普遍建议')[0], '37380191')

  const kept = auditConsultAnswer({
    question,
    body: residual,
    candidates: [dhealth, vital, cochrane, laterMeta],
  })
  assert.match(kept.body, /不等于“完全没作用”/)
  assert.match(kept.body, /不能外推成普遍建议/)
  assert.deepEqual(pmidsOnLine(kept, '不能外推成普遍建议'), ['55530341'])
})

test('PMID verification drops an explicit miss and keeps a network failure', async () => {
  const calls = []
  const fetchImpl = async (url) => {
    calls.push(url)
    return {
      ok: true,
      async json() {
        return { result: { uids: ['36482258'], 36482258: { uid: '36482258', title: 'NMN trial' }, 111: { error: 'cannot get document summary' } } }
      },
    }
  }
  const verdict = await verifyPmids(['36482258', '111', 'not-a-pmid'], fetchImpl)
  assert.equal(verdict.get('36482258'), true)
  assert.equal(verdict.get('111'), false)
  assert.equal(verdict.has('not-a-pmid'), false)
  const failed = await verifyPmids(['36482258'], async () => { throw new Error('offline') })
  assert.equal(failed.get('36482258'), null)
  assert.equal(calls.length, 1)
})

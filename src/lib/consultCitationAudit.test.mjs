import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  CHECKED_PRIMARIES,
  auditConsultAnswer,
  cleanDisplayTitle,
  formatAuditedConsultText,
  textHasMirrorWording,
} from './consultCitationAudit.js'
import { verifyPmids } from './consultCitationVerify.js'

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
  assert.ok(audited.references.some((item) => item.evidenceType === '系统综述'))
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

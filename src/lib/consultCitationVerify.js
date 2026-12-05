/**
 * 展示前核对 PMID 是否在 PubMed 里，并在能连上时读出版类型。
 * 网络失败时 exists 保持 null，调用方不得因此删掉文献，也不得编造编号。
 * 只有 PubMed 明确回答“没有这条记录”时 exists 才是 false。
 * 出版类型只抄 PubMed 返回的字段，不根据题名补写。
 */

const CHUNK = 40

function validPmids(pmids) {
  return [...new Set((pmids || []).map((id) => String(id).trim()))]
    .filter((id) => /^\d{1,8}$/.test(id) && Number(id) > 0)
}

function summaryPublicationTypes(row) {
  const raw = row?.pubtype ?? row?.pubtypes ?? row?.pubType ?? row?.publicationtypes ?? row?.publicationTypes
  if (!raw) return []
  const list = Array.isArray(raw) ? raw : [raw]
  return list
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean)
}

function summaryPubdate(row) {
  const raw = row?.pubdate ?? row?.pubDate ?? ''
  return typeof raw === 'string' ? raw.trim() : ''
}

async function lookupChunk(ids, fetchImpl) {
  const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json`
  const res = await fetchImpl(url, { signal: AbortSignal.timeout(4000) })
  if (!res.ok) return null
  const payload = await res.json()
  const result = payload?.result
  if (!result || typeof result !== 'object') return null
  return result
}

export async function lookupPmidRecords(pmids, fetchImpl = fetch) {
  const ids = validPmids(pmids)
  const records = new Map(ids.map((id) => [id, { exists: null, publicationTypes: [], pubdate: '' }]))
  if (!ids.length) return { reachable: true, records }
  let reachable = false
  for (let i = 0; i < ids.length; i += CHUNK) {
    const chunk = ids.slice(i, i + CHUNK)
    let result
    try {
      result = await lookupChunk(chunk, fetchImpl)
    } catch {
      result = null
    }
    if (!result) continue
    reachable = true
    const uids = Array.isArray(result.uids) ? result.uids.map(String) : null
    for (const id of chunk) {
      const row = result[id]
      if (row && typeof row === 'object' && row.error) {
        records.set(id, { exists: false, publicationTypes: [], pubdate: '' })
        continue
      }
      if (row && typeof row === 'object' && (row.uid || row.title)) {
        records.set(id, {
          exists: true,
          publicationTypes: summaryPublicationTypes(row),
          pubdate: summaryPubdate(row),
        })
        continue
      }
      if (uids && !uids.includes(id)) records.set(id, { exists: false, publicationTypes: [], pubdate: '' })
    }
  }
  return { reachable, records }
}

export async function verifyPmids(pmids, fetchImpl = fetch) {
  const looked = await lookupPmidRecords(pmids, fetchImpl)
  const verdict = new Map()
  for (const [id, row] of looked.records) verdict.set(id, row.exists)
  return verdict
}

/**
 * 展示前核对 PMID 是否在 PubMed 里。
 * 网络失败时返回 null，调用方不得因此删掉文献，也不得编造编号。
 * 只有 PubMed 明确回答“没有这条记录”时才返回 false。
 */

export async function verifyPmids(pmids, fetchImpl = fetch) {
  const ids = [...new Set((pmids || []).map((id) => String(id).trim()))]
    .filter((id) => /^\d{1,8}$/.test(id) && Number(id) > 0)
    .slice(0, 40)
  const verdict = new Map(ids.map((id) => [id, null]))
  if (!ids.length) return verdict
  const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json`
  let payload
  try {
    const res = await fetchImpl(url, { signal: AbortSignal.timeout(4000) })
    if (!res.ok) return verdict
    payload = await res.json()
  } catch {
    return verdict
  }
  const result = payload?.result
  if (!result || typeof result !== 'object') return verdict
  const uids = Array.isArray(result.uids) ? result.uids.map(String) : null
  for (const id of ids) {
    const row = result[id]
    if (row && typeof row === 'object' && row.error) {
      verdict.set(id, false)
      continue
    }
    if (row && typeof row === 'object' && (row.uid || row.title)) {
      verdict.set(id, true)
      continue
    }
    if (uids && !uids.includes(id)) verdict.set(id, false)
  }
  return verdict
}

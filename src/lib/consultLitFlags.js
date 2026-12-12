const STORAGE_KEY = 'health-platform-consult-lit'

export function emptyConsultLitFlags() {
  return { pubmed: false, cochrane: false, europepmc: false }
}

export function consultLitFlagKey(sessionId) {
  return `${STORAGE_KEY}:${sessionId}`
}

export function readConsultLitFlags(sessionId, storage) {
  const empty = emptyConsultLitFlags()
  if (!sessionId || !storage) return empty
  try {
    const raw = storage.getItem(consultLitFlagKey(sessionId))
    if (!raw) return empty
    const data = JSON.parse(raw)
    if (!data || typeof data !== 'object') return empty
    return {
      pubmed: Boolean(data.pubmed),
      cochrane: Boolean(data.cochrane),
      europepmc: Boolean(data.europepmc),
    }
  } catch {
    return empty
  }
}

export function writeConsultLitFlags(sessionId, flags, storage) {
  if (!sessionId || !storage) return
  try {
    storage.setItem(consultLitFlagKey(sessionId), JSON.stringify({
      pubmed: Boolean(flags?.pubmed),
      cochrane: Boolean(flags?.cochrane),
      europepmc: Boolean(flags?.europepmc),
    }))
  } catch {
    /* 隐私模式等写不进去时，开关仍留在当前页面 */
  }
}

export function loadConsultLitFlags(sessionId) {
  if (typeof localStorage === 'undefined') return emptyConsultLitFlags()
  return readConsultLitFlags(sessionId, localStorage)
}

export function saveConsultLitFlags(sessionId, flags) {
  if (typeof localStorage === 'undefined') return
  writeConsultLitFlags(sessionId, flags, localStorage)
}

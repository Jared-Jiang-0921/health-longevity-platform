/** 旧会话没有 entry 时，按自我健康促进处理。 */
export function consultSessionKind(row) {
  const entry = row?.entry
  if (entry === 'professional' || entry === 'general' || entry === 'tcm') return entry
  return 'general'
}

/** 清空只删当前咨询类型，列表里另一种会话留下来。 */
export function sessionsToClear(sessions, entry) {
  const kind = entry === 'professional' || entry === 'tcm' ? entry : 'general'
  return (Array.isArray(sessions) ? sessions : []).filter((row) => consultSessionKind(row) === kind)
}

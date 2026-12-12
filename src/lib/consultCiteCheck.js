/** 刚生成完的专业回答，在引用核对结束前先保持原文，并显示正在核对。 */
export function showProfessionalCiteCheck({
  armed = false,
  last = false,
  professional = false,
  streaming = false,
  crisis = false,
  content = '',
  resolved = null,
} = {}) {
  return Boolean(
    armed
    && last
    && professional
    && !streaming
    && !crisis
    && !resolved
    && String(content || '').trim(),
  )
}

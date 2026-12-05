/** Shows the last 5 letters before @ and the domain. The earlier letters stay hidden. */
export function maskEmail(email: string) {
  const trimmed = email.trim()
  const at = trimmed.lastIndexOf('@')
  if (at <= 0) return trimmed
  const local = trimmed.slice(0, at)
  const domain = trimmed.slice(at + 1)
  const visible = local.slice(-5)
  const hiddenCount = Math.max(0, local.length - visible.length)
  const hidden = hiddenCount > 0 ? '•'.repeat(Math.min(hiddenCount, 8)) : ''
  return `${hidden}${visible}@${domain}`
}

export const uid = () => Math.random().toString(36).slice(2, 10)
export const DAY = 86400000
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
export const todayISO = (d = new Date()) => d.toISOString().slice(0, 10)
export const addDaysISO = (days, from = new Date()) => todayISO(new Date(from.getTime() + days * DAY))
export const daysUntil = iso => Math.ceil((new Date(iso + 'T00:00') - new Date(todayISO() + 'T00:00')) / DAY)
export const fmtDate = iso => new Date(iso + 'T00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
export const fmtShort = iso => new Date(iso + 'T00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
export const todayIdx = () => (new Date().getDay() + 6) % 7 // Mon = 0
export const money = (n, c = '$') => c + Math.round(n).toLocaleString()
export const hue = s => [...String(s)].reduce((a, ch) => a + ch.charCodeAt(0) * 7, 11) % 360
export const timeAgo = ts => {
  const s = (Date.now() - new Date(ts)) / 1000
  if (s < 60) return 'just now'
  if (s < 3600) return Math.floor(s / 60) + 'm ago'
  if (s < 86400) return Math.floor(s / 3600) + 'h ago'
  return Math.floor(s / 86400) + 'd ago'
}
export const byTime = (a, b) => a.time.localeCompare(b.time)
export const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const TYPE_TONE = {
  Strength: 'or', HIIT: 'rd', Yoga: 'te', Spin: 'sk', Boxing: 'go',
  Pilates: 'li', CrossFit: 'or', Mobility: 'te', Powerlifting: 'or'
}
export const TONE_HEX = { or: '#ff7a2f', rd: '#ff6b7a', te: '#39d0b8', sk: '#4cc3ff', go: '#ffc24d', li: '#a8e34d' }
export const PLAN_COLOR = { Basic: 'var(--sk)', Pro: 'var(--or)', Elite: 'var(--li)' }
export const download = (name, data) => {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}
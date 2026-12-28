const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

/** ₹1,38,000 */
export const money = (n: number) => inr.format(Number(n) || 0)

/** ₹1.38L / ₹23k / ₹850 — for chips and compact tiles. */
export function moneyShort(n: number) {
  const v = Math.abs(Number(n) || 0)
  const sign = Number(n) < 0 ? '−' : ''
  if (v >= 1e7) return `${sign}₹${(v / 1e7).toFixed(2).replace(/\.?0+$/, '')}Cr`
  if (v >= 1e5) return `${sign}₹${(v / 1e5).toFixed(2).replace(/\.?0+$/, '')}L`
  if (v >= 1e3) return `${sign}₹${(v / 1e3).toFixed(v >= 1e4 ? 0 : 1).replace(/\.0$/, '')}k`
  return `${sign}₹${Math.round(v)}`
}

/** Current month as YYYY-MM in India time, not UTC. */
export const ym = (date = new Date()) => {
  const ist = new Date(date.getTime() + (330 + date.getTimezoneOffset()) * 60000)
  return `${ist.getFullYear()}-${String(ist.getMonth() + 1).padStart(2, '0')}`
}

export function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(Date.UTC(y, m - 1 + delta, 1))
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}

export function monthLabel(month: string, style: 'short' | 'long' = 'short') {
  const [y, m] = month.split('-').map(Number)
  const name = new Date(Date.UTC(y, m - 1, 1)).toLocaleString('en-IN', { month: style, timeZone: 'UTC' })
  return style === 'short' ? name.slice(0, 3) : name
}

export function monthYear(month: string) {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}

export function dayMonth(date: string) {
  const d = new Date(`${String(date).slice(0, 10)}T00:00:00Z`)
  if (isNaN(d.getTime())) return String(date)
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

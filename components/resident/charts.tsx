'use client'
import { useId } from 'react'

/** Area sparkline that stretches to its container width. */
export function Sparkline({ values, label }: { values: number[], label: string }) {
  const id = useId().replace(/:/g, '')
  if (values.length < 2) return null
  const w = 320, h = 70, pad = 6
  const min = Math.min(...values), max = Math.max(...values)
  const span = max - min || 1
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, pad + (1 - (v - min) / span) * (h - pad * 2)])
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  const area = `${line} L${w} ${h} L0 ${h} Z`
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={label}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C6F432" stopOpacity=".35" /><stop offset="1" stopColor="#C6F432" stopOpacity="0" /></linearGradient></defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke="#C6F432" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/** Progress ring with a centred percentage. */
export function Ring({ value, total, size = 104 }: { value: number, total: number, size?: number }) {
  const r = 42, c = 2 * Math.PI * r
  const pct = total ? Math.round((value / total) * 100) : 0
  return (
    <svg width={size} height={size} viewBox="0 0 104 104" role="img" aria-label={`${value} of ${total} flats paid`}>
      <circle cx="52" cy="52" r={r} fill="none" stroke="#232D38" strokeWidth="12" />
      <circle cx="52" cy="52" r={r} fill="none" stroke="#C6F432" strokeWidth="12" strokeLinecap="round"
        strokeDasharray={`${(c * pct) / 100} ${c}`} transform="rotate(-90 52 52)" />
      <text x="52" y="50" textAnchor="middle" fill="#EEF2F5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fontSize="22">{pct}%</text>
      <text x="52" y="67" textAnchor="middle" fill="#8B98A5" fontFamily="Sora, sans-serif" fontSize="10">paid</text>
    </svg>
  )
}

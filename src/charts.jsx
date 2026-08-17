import React from 'react'

export function Bars({ data, labels, h = 150, tone = 'var(--or)', fmt = v => v }) {
  const max = Math.max(...data, 1) * 1.12
  const bw = 480 / data.length
  return (
    <div>
      <svg viewBox="0 0 480 150" preserveAspectRatio="none" style={{ width: '100%', height: h, display: 'block' }}>
        {data.map((v, i) => {
          const bh = (v / max) * 142
          return (
            <rect key={i} x={i * bw + bw * .18} y={150 - bh} width={bw * .64} height={bh} rx="3"
              className="bar" style={{ fill: tone, opacity: .5 + (v / max) * .5 }}>
              <title>{labels?.[i]}: {fmt(v)}</title>
            </rect>
          )
        })}
      </svg>
      {labels && <div className="bar-labels">{labels.map((l, i) => <span key={i}>{l}</span>)}</div>}
    </div>
  )
}

export function Spark({ data, w = 140, h = 40, tone = 'var(--te)' }) {
  if (!data?.length) return null
  const max = Math.max(...data, 1), min = Math.min(...data, 0)
  const pts = data.map((v, i) => [i / (data.length - 1) * w, h - ((v - min) / (max - min || 1)) * (h - 8) - 4])
  const line = pts.map(p => p.join(',')).join(' ')
  return (
    <svg width={w} height={h} className="spark">
      <polygon points={`0,${h} ${line} ${w},${h}`} fill={tone} opacity=".12" />
      <polyline points={line} fill="none" stroke={tone} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

export function Donut({ parts, size = 150, th = 16 }) {
  const total = parts.reduce((a, p) => a + p.v, 0) || 1
  const r = (size - th) / 2, C = 2 * Math.PI * r
  let acc = 0
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--bg2)" strokeWidth={th} fill="none" />
      {parts.map((p, i) => {
        const len = (p.v / total) * C
        const el = <circle key={i} cx={size / 2} cy={size / 2} r={r} stroke={p.color} strokeWidth={th} fill="none"
          strokeDasharray={`${Math.max(len - 2.5, 0)} ${C - Math.max(len - 2.5, 0)}`} strokeDashoffset={-acc} />
        acc += len
        return el
      })}
    </svg>
  )
}
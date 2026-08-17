import React, { useEffect } from 'react'
import { hue, clamp } from './helpers'

/* ---------------- ICONS ---------------- */
const P = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  users: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  scan: <><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" /><line x1="7" y1="12" x2="17" y2="12" /></>,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>,
  dumbbell: <><path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11" /></>,
  card: <><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></>,
  wrench: <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />,
  sliders: <><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" /></>,
  bell: <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>,
  search: <><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></>,
  plus: <><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>,
  x: <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>,
  chevR: <polyline points="9 18 15 12 9 6" />,
  chevD: <polyline points="6 9 12 15 18 9" />,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></>,
  bolt: <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />,
  flame: <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z" />,
  clock: <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>,
  download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></>,
  pencil: <path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />,
  trash: <><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></>,
  check: <polyline points="20 6 9 17 4 12" />,
  alert: <><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></>,
  up: <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></>,
  sparkle: <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" />,
  command: <path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />,
  menu: <><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></>,
  activity: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
  trophy: <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2z" /></>,
  timer: <><line x1="10" y1="2" x2="14" y2="2" /><line x1="12" y1="14" x2="15" y2="11" /><circle cx="12" cy="14" r="8" /></>,
  phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />,
  mail: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></>,
  filter: <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />,
  refresh: <><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></>,
  expand: <><polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" /><line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" /></>,
  dot: <circle cx="12" cy="12" r="4" />,
}
export function Icon({ n, s = 18, className = '' }) {
  return (
    <svg className={className} width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[n] || P.dot}
    </svg>
  )
}

/* ---------------- PRIMITIVES ---------------- */
export const Btn = ({ v = 'ghost', s = 'md', icon, children, className = '', ...p }) => (
  <button className={`btn b-${v} bs-${s} ${className}`} {...p}>
    {icon && <Icon n={icon} s={s === 'sm' ? 14 : 16} />}{children}
  </button>
)

export const Badge = ({ t = 'mut', dot, children }) => (
  <span className={`bdg t-${t}`}>{dot && <i className={`dot d-${t}`} />}{children}</span>
)

export const Input = p => <input className="inp" {...p} />
export const Select = ({ children, ...p }) => <select className="inp" {...p}>{children}</select>
export const TextArea = p => <textarea className="inp" rows={3} {...p} />
export const Field = ({ l, children, err }) => (
  <label className="field"><span className="flabel">{l}</span>{children}{err && <span className="ferr">{err}</span>}</label>
)

export function Avatar({ name = '', size = 36 }) {
  const h = hue(name)
  const ini = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
  return (
    <div className="avatar" style={{ width: size, height: size, background: `hsl(${h} 45% 20%)`, color: `hsl(${h} 85% 72%)`, border: `1px solid hsl(${h} 60% 32%)`, fontSize: size * .36 }}>
      {ini}
    </div>
  )
}

export const Meter = ({ v, max = 100, t = 'or', h = 6 }) => (
  <div className="meter" style={{ height: h }}><i className={`m-${t}`} style={{ width: clamp(v / max * 100, 0, 100) + '%' }} /></div>
)

export const Stars = ({ r }) => (
  <span className="stars" title={`${r} / 5`}>
    {[1, 2, 3, 4, 5].map(i => (
      <svg key={i} width="12" height="12" viewBox="0 0 24 24" fill={i <= Math.round(r) ? 'var(--go)' : 'none'}
        stroke="var(--go)" strokeWidth="1.6" opacity={i <= Math.round(r) ? 1 : .3}>
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77 5.82 21.02 7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ))}
  </span>
)

export function useEsc(on, active = true) {
  useEffect(() => {
    if (!active) return
    const h = e => { if (e.key === 'Escape') on() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [on, active])
}

export function Modal({ title, sub, children, onClose, width = 560, footer }) {
  useEsc(onClose)
  return (
    <div className="ovl" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ width: `min(${width}px,94vw)` }}>
        <div className="m-head">
          <div><h3 className="disp m-title">{title}</h3>{sub && <p className="m-sub">{sub}</p>}</div>
          <Btn v="ghost" s="sm" icon="x" onClick={onClose} aria-label="Close" />
        </div>
        <div className="m-body">{children}</div>
        {footer && <div className="m-foot">{footer}</div>}
      </div>
    </div>
  )
}

export function Drawer({ children, onClose }) {
  useEsc(onClose)
  return (
    <>
      <div className="ovl plain" onMouseDown={onClose} />
      <aside className="drawer">{children}</aside>
    </>
  )
}

export const Empty = ({ icon = 'search', text }) => (
  <div className="empty"><Icon n={icon} s={28} /><p>{text}</p></div>
)

/* Confetti burst 🎊 */
const CONF = ['#ff7a2f', '#39d0b8', '#a8e34d', '#4cc3ff', '#ffc24d', '#ff6b7a']
export function Burst() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 34 }, (_, i) => (
        <i key={i} style={{
          left: Math.random() * 100 + '%', background: CONF[i % CONF.length],
          animationDelay: Math.random() * .5 + 's', transform: `rotate(${Math.random() * 360}deg)`,
        }} />
      ))}
    </div>
  )
}
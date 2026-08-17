import React, { useEffect, useRef, useState } from 'react'
import { useApp } from '../store'
import { Icon } from '../ui'
import { download } from '../helpers'

export default function CommandPalette({ open, onClose }) {
  const { state, navigate, toast } = useApp()
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const ref = useRef(null)

  useEffect(() => { if (open) { setQ(''); setI(0); setTimeout(() => ref.current?.focus(), 40) } }, [open])

  const cmds = [
    ['Go to · Dashboard', 'grid', () => navigate('dashboard')],
    ['Go to · Members', 'users', () => navigate('members')],
    ['Go to · Check-in Kiosk', 'scan', () => navigate('checkin')],
    ['Go to · Schedule', 'calendar', () => navigate('schedule')],
    ['Go to · Trainers', 'dumbbell', () => navigate('trainers')],
    ['Go to · Billing', 'card', () => navigate('billing')],
    ['Go to · Equipment', 'wrench', () => navigate('equipment')],
    ['Go to · Settings', 'sliders', () => navigate('settings')],
    ['Action · Add new member', 'plus', () => navigate('members', { modal: 'add' })],
    ['Action · Record a sale', 'card', () => navigate('billing', { modal: 'sale' })],
    ['Action · Export data (JSON)', 'download', () => { download('edf-gym-data.json', JSON.stringify(state, null, 2)); toast('📦 Data exported') }],
    ['Action · Reset demo data', 'refresh', () => navigate('settings', { confirmReset: true })],
  ]
  const ql = q.trim().toLowerCase()
  const memberHits = ql
    ? state.members.filter(m => m.name.toLowerCase().includes(ql)).slice(0, 5)
      .map(m => [`Open member · ${m.name}`, 'user', () => navigate('members', { open: m.id })])
    : []
  const list = [...cmds.filter(c => c[0].toLowerCase().includes(ql)), ...memberHits]

  useEffect(() => {
    if (!open) return
    const h = e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setI(x => Math.min(x + 1, list.length - 1)) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setI(x => Math.max(x - 1, 0)) }
      if (e.key === 'Enter' && list[i]) { list[i][2](); onClose() }
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, i, list.length]) // eslint-disable-line

  if (!open) return null
  return (
    <div className="ovl pal-ovl" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="palette">
        <div className="pal-input">
          <Icon n="search" s={16} />
          <input ref={ref} value={q} onChange={e => { setQ(e.target.value); setI(0) }}
            placeholder="Type a command or search members…" />
          <kbd className="kbd">esc</kbd>
        </div>
        <div className="pal-list">
          {list.length === 0 && <div className="pal-empty">No matches — try “members”, “sale”, “kiosk”…</div>}
          {list.map(([label, icon, run], idx) => (
            <button key={label} className={`pal-item ${idx === i ? 'on' : ''}`}
              onMouseEnter={() => setI(idx)} onClick={() => { run(); onClose() }}>
              <Icon n={icon} s={15} />{label}
              {idx === i && <span className="pal-hit">↵</span>}
            </button>
          ))}
        </div>
        <div className="pal-foot"><span><kbd className="kbd">↑↓</kbd> navigate</span><span><kbd className="kbd">↵</kbd> select</span><span className="pal-brand">EDF · IRON OS</span></div>
      </div>
    </div>
  )
}
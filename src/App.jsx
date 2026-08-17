import React, { useEffect, useMemo, useState } from 'react'
import { AppProvider, useApp } from './store'
import { Icon, Btn, Avatar, Badge } from './ui'
import { daysUntil, todayISO, timeAgo } from './helpers'
import CommandPalette from './components/CommandPalette'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Members from './pages/Members'
import CheckIn from './pages/CheckIn'
import Schedule from './pages/Schedule'
import Trainers from './pages/Trainers'
import Billing from './pages/Billing'
import Equipment from './pages/Equipment'
import Settings from './pages/Settings'

const NAV = [
  ['dashboard', 'Dashboard', 'grid'], ['members', 'Members', 'users'], ['checkin', 'Check-in Kiosk', 'scan'],
  ['schedule', 'Schedule', 'calendar'], ['trainers', 'Trainers', 'dumbbell'], ['billing', 'Billing', 'card'],
  ['equipment', 'Equipment', 'wrench'], ['settings', 'Settings', 'sliders'],
]
const PAGES = { dashboard: Dashboard, members: Members, checkin: CheckIn, schedule: Schedule, trainers: Trainers, billing: Billing, equipment: Equipment, settings: Settings }

const Bg = () => <div className="bg" aria-hidden="true" />

function Sidebar({ open, close }) {
  const { state, page, navigate, user, setUser, toast } = useApp()
  const inNow = state.log.filter(l => l.day === todayISO() && !l.out).length
  const pct = Math.round(inNow / state.gym.capacity * 100)
  return (
    <>
      {open && <div className="side-catch" onClick={close} />}
      <aside className={`side ${open ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-badge">E</div>
          <div><span className="disp brand-name">{state.gym.name}</span><span className="brand-sub">IRON OS</span></div>
        </div>
        <nav className="nav">
          {NAV.map(([id, label, icon]) => (
            <button key={id} className={`nav-item ${page === id ? 'on' : ''}`} onClick={() => { navigate(id); close() }}>
              <Icon n={icon} s={17} />{label}
              {id === 'checkin' && <span className="live-tag"><i className="pulse-dot sm" />LIVE</span>}
            </button>
          ))}
        </nav>
        <div className="side-cap card">
          <div className="sc-row"><span className="pulse-dot" /><b>{inNow}</b><span className="mut">inside now</span></div>
          <div className="meter"><i className={pct > 80 ? 'm-rd' : 'm-te'} style={{ width: pct + '%' }} /></div>
          <span className="khint">{pct}% of {state.gym.capacity} capacity</span>
        </div>
        <div className="side-user">
          <Avatar name={user || 'Coach'} size={34} />
          <div><b>{user}</b><span className="mut">Front desk</span></div>
          <button className="icon-btn" title="Sign out" onClick={() => { localStorage.removeItem('edf-user'); setUser(''); toast('👋 Signed out') }}><Icon n="logout" s={16} /></button>
        </div>
      </aside>
    </>
  )
}

function Topbar({ menu }) {
  const { state, page, navigate } = useApp()
  const [bell, setBell] = useState(false)
  const notes = useMemo(() => [
    ...state.members.filter(m => m.status === 'active' && daysUntil(m.expires) >= 0 && daysUntil(m.expires) <= 7)
      .map(m => ({ tone: 'go', icon: 'clock', text: `${m.name} expires in ${daysUntil(m.expires)}d`, go: ['members', { open: m.id }] })),
    ...state.equipment.filter(e => e.status !== 'ok').map(e => ({ tone: 'rd', icon: 'wrench', text: `${e.name} — ${e.status === 'out' ? 'out of order' : 'in maintenance'}`, go: ['equipment'] })),
    ...state.invoices.filter(i => i.status === 'overdue').map(i => ({ tone: 'or', icon: 'card', text: `${i.id} overdue · ${state.gym.currency}${i.amount}`, go: ['billing'] })),
  ], [state])
  const Page = PAGES[page]
  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={menu}><Icon n="menu" s={18} /></button>
      <div className="tb-title"><span className="disp">{NAV.find(n => n[0] === page)?.[1].toUpperCase()}</span></div>
      <div className="tb-right">
        <button className="search-pill" onClick={() => window.dispatchEvent(new CustomEvent('edf:palette'))}>
          <Icon n="search" s={14} />Search<kbd className="kbd">⌘K</kbd>
        </button>
        <div className="bell-wrap">
          <button className="icon-btn" onClick={() => setBell(b => !b)}>
            <Icon n="bell" s={17} />{notes.length > 0 && <span className="bell-dot">{notes.length}</span>}
          </button>
          {bell && <>
            <div className="catch" onClick={() => setBell(false)} />
            <div className="dropdown">
              <div className="dd-head">Notifications</div>
              {notes.length === 0 && <p className="mut sm pad">All clear. 🎉</p>}
              {notes.slice(0, 8).map((n, i) => (
                <button className="dd-item" key={i} onClick={() => { navigate(...n.go); setBell(false) }}>
                  <span className={`dd-ic t-${n.tone}`}><Icon n={n.icon} s={13} /></span>{n.text}
                </button>
              ))}
            </div>
          </>}
        </div>
      </div>
    </header>
  )
}

const ToastHost = () => {
  const { toasts } = useApp()
  return <div className="toasts">{toasts.map(t => <div key={t.id} className={`toast t-${t.tone}`}>{t.msg}</div>)}</div>
}

function Shell() {
  const { user, page } = useApp()
  const [pal, setPal] = useState(false)
  const [side, setSide] = useState(false)
  const Page = PAGES[page] || Dashboard

  useEffect(() => {
    const h = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPal(p => !p) }
    }
    const openPal = () => setPal(true)
    window.addEventListener('keydown', h)
    window.addEventListener('edf:palette', openPal)
    return () => { window.removeEventListener('keydown', h); window.removeEventListener('edf:palette', openPal) }
  }, [])

  if (!user) return <><Bg /><Login /><ToastHost /></>
  return (
    <div className="app">
      <Bg />
      <Sidebar open={side} close={() => setSide(false)} />
      <div className="main">
        <Topbar menu={() => setSide(s => !s)} />
        <main className="content" key={page}><Page /></main>
      </div>
      <CommandPalette open={pal} onClose={() => setPal(false)} />
      <ToastHost />
    </div>
  )
}

export default function App() {
  return <AppProvider><Shell /></AppProvider>
}
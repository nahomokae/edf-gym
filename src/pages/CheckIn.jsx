import React, { useEffect, useState } from 'react'
import { useApp } from '../store'
import { Icon, Btn, Avatar, Meter, Badge, Burst } from '../ui'
import { todayISO, addDaysISO } from '../helpers'

export default function CheckIn() {
  const { state, dispatch, toast } = useApp()
  const { members, log, gym } = state
  const [now, setNow] = useState(new Date())
  const [q, setQ] = useState('')
  const [guest, setGuest] = useState('')
  const [burst, setBurst] = useState(0)
  const [last, setLast] = useState(null)

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t) }, [])

  const t = todayISO()
  const inNow = log.filter(l => l.day === t && !l.out)
  const inside = id => log.some(l => l.memberId === id && l.day === t && !l.out)
  const hits = q ? members.filter(m => m.status !== 'frozen' && (m.name + m.email).toLowerCase().includes(q.toLowerCase())).slice(0, 6) : []
  const mName = id => members.find(m => m.id === id)?.name

  const doCheckIn = m => {
    if (inside(m.id)) return toast(`${m.name} is already checked in`, 'warn')
    const ns = m.lastIn === t ? m.streak || 0 : (m.lastIn === addDaysISO(-1) ? (m.streak || 0) + 1 : 1)
    dispatch({ type: 'CHECK_IN', id: m.id })
    setLast({ name: m.name, streak: ns, plan: m.plan })
    setBurst(Date.now())
    setQ('')
    toast(`⚡ ${m.name} — have a great session!`)
  }

  const addGuest = () => {
    const name = guest.trim() || 'Day Pass Guest'
    dispatch({ type: 'GUEST_IN', name })
    setLast({ name, streak: 0, guest: true })
    setBurst(Date.now()); setGuest('')
  }

  const hh = String(now.getHours()).padStart(2, '0'), mm = String(now.getMinutes()).padStart(2, '0'), ss = String(now.getSeconds()).padStart(2, '0')
  const full = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()

  return (
    <div className="page">
      {burst > 0 && <Burst key={burst} />}
      <header className="phead">
        <div><h1 className="disp ptitle">CHECK-IN KIOSK</h1><p className="psub">Front-desk mode · tap a member to check them in.</p></div>
        <Btn v="soft" icon="expand" onClick={full}>Fullscreen</Btn>
      </header>

      <div className="kiosk">
        <div className="kiosk-left">
          <div className="card klock-card">
            <div className="klock mono">{hh}:{mm}<span className="klock-sec">{ss}</span></div>
            <div className="kdate">{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} · {gym.name}</div>
            <div className="kcap">
              <div className="kcap-top"><span className="pulse-dot" /><b>{inNow.length} in the gym</b><span className="mut">capacity {gym.capacity}</span></div>
              <Meter v={inNow.length} max={gym.capacity} t={inNow.length / gym.capacity > .8 ? 'rd' : 'te'} h={10} />
            </div>
          </div>

          <div className="card ksearch">
            <div className="searchbox big"><Icon n="search" s={18} />
              <input autoFocus placeholder="Search member to check in…" value={q} onChange={e => setQ(e.target.value)} />
            </div>
            <div className="kresults">
              {hits.map(m => (
                <button className="kresult" key={m.id} onClick={() => doCheckIn(m)}>
                  <Avatar name={m.name} size={38} />
                  <div><b>{m.name}</b><span className="mut">{m.plan} · {m.visits} visits</span></div>
                  {inside(m.id) ? <Badge t="te" dot>inside</Badge> : <span className="kresult-go"><Icon n="bolt" s={15} />IN</span>}
                </button>
              ))}
              {q && hits.length === 0 && <p className="mut sm pad">No member found — register them or add a guest pass below.</p>}
            </div>
            <div className="kguest">
              <input className="inp" placeholder="🎟️ Guest name (day pass)…" value={guest} onChange={e => setGuest(e.target.value)} onKeyDown={e => e.key === 'Enter' && addGuest()} />
              <Btn v="soft" onClick={addGuest}>Guest in</Btn>
            </div>
          </div>

          {last && (
            <div className="ksuccess" key={burst}>
              <Icon n="check" s={22} />
              <div><b>{last.name} checked in{last.guest ? ' (guest)' : ''}!</b>
                <span>{last.guest ? 'Enjoy your visit 🙌' : last.streak >= 2 ? `🔥 ${last.streak}-day streak — keep it alive!` : 'Welcome back 💪'}</span>
              </div>
            </div>
          )}
        </div>

        <div className="kiosk-right">
          <div className="card pad0 grow">
            <div className="card-t pad"><span>Currently inside</span><Badge t="te" dot>{inNow.length}</Badge></div>
            <div className="list">
              {inNow.map(l => (
                <div className="list-row static" key={l.id}>
                  {l.guest ? <Avatar name={l.guest} size={32} /> : <Avatar name={mName(l.memberId) || 'G'} size={32} />}
                  <div className="lr-main"><b>{l.guest || mName(l.memberId)}</b><span>in at {new Date(l.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></div>
                  <Btn v="ghost" s="sm" onClick={() => { dispatch({ type: 'CHECK_OUT', id: l.memberId }); toast('👋 Checked out') }} disabled={!!l.guest}>Out</Btn>
                </div>
              ))}
              {inNow.length === 0 && <p className="mut sm pad">Nobody inside right now.</p>}
            </div>
          </div>
          <div className="card pad0">
            <div className="card-t pad"><span>Today's log</span></div>
            <div className="feed klog">
              {log.filter(l => l.day === t).slice(0, 9).map(l => (
                <div className="feed-item" key={l.id}>
                  <p>{l.guest ? `🎟️ ${l.guest}` : `⚡ ${mName(l.memberId)}`} {l.out ? '· out ' + new Date(l.out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</p>
                  <span>{new Date(l.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
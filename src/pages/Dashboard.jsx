import React from 'react'
import { useApp } from '../store'
import { Icon, Btn, Avatar, Meter, Badge } from '../ui'
import { Bars, Spark, Donut } from '../charts'
import { todayISO, addDaysISO, daysUntil, fmtShort, timeAgo, money, byTime, todayIdx, PLAN_COLOR } from '../helpers'

export default function Dashboard() {
  const { state, navigate, dispatch, toast, user } = useApp()
  const { members, classes, log, gym, equipment, invoices, revenue, activity } = state
  const t = todayISO(), ti = todayIdx()

  const active = members.filter(m => m.status === 'active' && daysUntil(m.expires) >= 0)
  const inNow = log.filter(l => l.day === t && !l.out)
  const todayClasses = classes.filter(c => c.day === ti).sort(byTime)
  const mrr = active.reduce((a, m) => a + gym.plans[m.plan], 0)
  const occ = todayClasses.length ? Math.round(todayClasses.reduce((a, c) => a + c.roster.length / c.capacity, 0) / todayClasses.length * 100) : 0
  const trend14 = Array.from({ length: 14 }, (_, i) => log.filter(l => l.day === addDaysISO(-(13 - i))).length)
  const planParts = ['Pro', 'Elite', 'Basic'].map(p => ({ label: p, v: active.filter(m => m.plan === p).length, color: PLAN_COLOR[p] }))
  const monthLabels = Array.from({ length: 12 }, (_, i) => { const d = new Date(); d.setMonth(d.getMonth() - (11 - i)); return d.toLocaleString(undefined, { month: 'short' }) })
  const expSoon = members.filter(m => m.status === 'active' && daysUntil(m.expires) >= 0 && daysUntil(m.expires) <= 30).sort((a, b) => daysUntil(a.expires) - daysUntil(b.expires))
  const streakers = [...members].sort((a, b) => b.streak - a.streak).slice(0, 5)
  const mName = id => members.find(m => m.id === id)?.name || 'Former member'

  /* ---- Coach IQ: rule-based insight engine ---- */
  const insights = []
  if (expSoon.filter(m => daysUntil(m.expires) <= 7).length)
    insights.push({ t: 'go', i: 'clock', x: `${expSoon.filter(m => daysUntil(m.expires) <= 7).length} memberships expire within 7 days — launch a renewal offer.`, go: ['members'] })
  if (occ && occ < 45) insights.push({ t: 'sk', i: 'calendar', x: `Today's classes are ${occ}% full — push a flash promo to fill spots.`, go: ['schedule'] })
  const maint = equipment.filter(e => e.status !== 'ok').length
  if (maint) insights.push({ t: 'rd', i: 'wrench', x: `${maint} machine${maint > 1 ? 's' : ''} need attention — book service before peak hours.`, go: ['equipment'] })
  const over = invoices.filter(v => v.status === 'overdue')
  if (over.length) insights.push({ t: 'or', i: 'card', x: `${money(over.reduce((a, v) => a + v.amount, 0), gym.currency)} in overdue invoices — send payment reminders.`, go: ['billing'] })
  const hrs = {}; log.forEach(l => { const h = new Date(l.at).getHours(); hrs[h] = (hrs[h] || 0) + 1 })
  const peak = Object.entries(hrs).sort((a, b) => b[1] - a[1])[0]
  if (peak) insights.push({ t: 'te', i: 'bolt', x: `Peak traffic ≈ ${+peak[0] % 12 || 12}${+peak[0] < 12 ? 'am' : 'pm'} — add staff coverage then.` })
  if (streakers[0]?.streak >= 7) insights.push({ t: 'li', i: 'trophy', x: `${members.filter(m => m.streak >= 7).length} members on 7-day+ streaks — celebrate at the front desk!`, go: ['members'] })

  const hour = new Date().getHours()
  const greet = hour < 12 ? 'GOOD MORNING' : hour < 18 ? 'GOOD AFTERNOON' : 'GOOD EVENING'

  return (
    <div className="page">
      <header className="phead">
        <div>
          <h1 className="disp ptitle">{greet}, {(user || 'Coach').split(' ')[0].toUpperCase()} <span className="pt-accent">🔥</span></h1>
          <p className="psub">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} · {gym.open}–{gym.close} · let's run the floor.</p>
        </div>
        <div className="phead-actions">
          <Btn v="soft" icon="scan" onClick={() => navigate('checkin')}>Open kiosk</Btn>
          <Btn v="primary" icon="plus" onClick={() => navigate('members', { modal: 'add' })}>New member</Btn>
        </div>
      </header>

      {/* KPI ROW */}
      <div className="g12">
        <div className="card kpi c3">
          <span className="klabel">Active members</span>
          <div className="krow"><b className="disp kval">{active.length}</b><Badge t="li" dot>live</Badge></div>
          <Spark data={trend14} tone="var(--li)" />
          <span className="khint">14-day check-in trend</span>
        </div>
        <div className="card kpi c3">
          <span className="klabel">In the gym now</span>
          <div className="krow"><b className="disp kval">{inNow.length}</b><span className="pulse-dot" /></div>
          <Meter v={inNow.length} max={gym.capacity} t={inNow.length / gym.capacity > .8 ? 'rd' : 'te'} />
          <span className="khint">{gym.capacity - inNow.length} of {gym.capacity} spots free</span>
        </div>
        <div className="card kpi c3">
          <span className="klabel">Est. monthly recurring</span>
          <div className="krow"><b className="disp kval">{money(mrr, gym.currency)}</b><Badge t="li"><Icon n="up" s={11} /> +6.2%</Badge></div>
          <Spark data={revenue.slice(-8).map(v => v / 100)} tone="var(--or)" />
          <span className="khint">from {active.length} active plans</span>
        </div>
        <div className="card kpi c3">
          <span className="klabel">Today's occupancy</span>
          <div className="krow"><b className="disp kval">{occ}%</b><Badge t="sk">{todayClasses.length} classes</Badge></div>
          <Meter v={occ} max={100} t="sk" />
          <span className="khint">avg. roster fill across today</span>
        </div>
      </div>

      {/* CHARTS ROW */}
      <div className="g12 mt">
        <div className="card c7">
          <div className="card-t"><span>Revenue — last 12 months</span><b className="disp">{money(revenue[11], gym.currency)}</b></div>
          <Bars data={revenue} labels={monthLabels} fmt={v => money(v, gym.currency)} />
        </div>
        <div className="card c5">
          <div className="card-t"><span>Member mix by plan</span></div>
          <div className="donut-row">
            <div className="donut-wrap">
              <Donut parts={planParts} />
              <div className="donut-center"><b className="disp">{active.length}</b><span>active</span></div>
            </div>
            <div className="legend">
              {planParts.map(p => (
                <div key={p.label} className="leg-item">
                  <i style={{ background: p.color }} /><span>{p.label}</span>
                  <b>{p.v}</b><em>{active.length ? Math.round(p.v / active.length * 100) : 0}%</em>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* OPS ROW */}
      <div className="g12 mt">
        <div className="card c5 pad0">
          <div className="card-t pad"><span>Today's classes</span><Btn v="ghost" s="sm" onClick={() => navigate('schedule')}>Full schedule <Icon n="chevR" s={13} /></Btn></div>
          {todayClasses.length === 0 && <div className="empty sm"><Icon n="calendar" s={22} /><p>No classes scheduled today.</p></div>}
          <div className="list">
            {todayClasses.map(c => (
              <button className="list-row" key={c.id} onClick={() => navigate('schedule')}>
                <span className="mono lr-time">{c.time}</span>
                <div className="lr-main"><b>{c.name}</b><span>{state.trainers.find(x => x.id === c.trainerId)?.name} · {c.dur} min</span></div>
                <div className="lr-meter"><Meter v={c.roster.length} max={c.capacity} t={c.roster.length >= c.capacity ? 'rd' : 'or'} /><span className="mono">{c.roster.length}/{c.capacity}</span></div>
              </button>
            ))}
          </div>
        </div>

        <div className="card c4">
          <div className="card-t"><span className="iq-title"><Icon n="sparkle" s={15} /> Coach IQ</span><Badge t="or">auto</Badge></div>
          <div className="iq-list">
            {insights.slice(0, 4).map((ins, i) => (
              <button key={i} className={`iq t-${ins.t}`} onClick={() => ins.go && navigate(...ins.go)}>
                <Icon n={ins.i} s={15} /><span>{ins.x}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card c3 pad0">
          <div className="card-t pad"><span>Live activity</span></div>
          <div className="feed">
            {activity.slice(0, 7).map(a => (
              <div className="feed-item" key={a.id}><p>{a.text}</p><span>{timeAgo(a.at)}</span></div>
            ))}
          </div>
        </div>
      </div>

      {/* RETENTION ROW */}
      <div className="g12 mt">
        <div className="card c7 pad0">
          <div className="card-t pad"><span>Expiring soon</span><Badge t="go">{expSoon.filter(m => daysUntil(m.expires) <= 7).length} critical</Badge></div>
          <div className="list">
            {expSoon.slice(0, 5).map(m => {
              const dd = daysUntil(m.expires)
              return (
                <div className="list-row static" key={m.id}>
                  <Avatar name={m.name} size={34} />
                  <div className="lr-main"><b>{m.name}</b><span>{m.plan} · since {fmtShort(m.joined)}</span></div>
                  <Badge t={dd <= 3 ? 'rd' : dd <= 7 ? 'go' : 'sk'}>{dd}d left</Badge>
                  <Btn v="soft" s="sm" onClick={() => { dispatch({ type: 'RENEW', id: m.id, months: 1 }); toast(`💳 ${m.name} renewed +1 month`) }}>Renew +1mo</Btn>
                </div>
              )
            })}
          </div>
        </div>
        <div className="card c5 pad0">
          <div className="card-t pad"><span>🔥 Streak leaderboard</span></div>
          <div className="list">
            {streakers.map((m, i) => (
              <div className="list-row static" key={m.id}>
                <span className={`rank r${i + 1}`}>{i + 1}</span>
                <Avatar name={m.name} size={32} />
                <div className="lr-main"><b>{m.name}</b><span>{m.visits} total visits</span></div>
                <span className="streak-flame"><Icon n="flame" s={15} />{m.streak}d</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
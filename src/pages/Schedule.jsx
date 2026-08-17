import React, { useState } from 'react'
import { useApp } from '../store'
import { Icon, Btn, Badge, Modal, Meter, Input, Select, Field, Avatar } from '../ui'
import { WD, TYPE_TONE, TONE_HEX, todayIdx, todayISO, addDaysISO, fmtShort, byTime, uid, daysUntil } from '../helpers'

const TYPES = ['All', 'Strength', 'HIIT', 'Yoga', 'Spin', 'Boxing', 'Pilates', 'CrossFit', 'Mobility']
const emptyCls = { name: '', type: 'Strength', trainerId: '', day: '0', time: '07:00', dur: '60', capacity: '16' }

export default function Schedule() {
  const { state, dispatch, toast } = useApp()
  const { classes, trainers, members, gym } = state
  const [ft, setFt] = useState('All')
  const [sel, setSel] = useState(null)
  const [add, setAdd] = useState(false)
  const [f, setF] = useState(emptyCls)
  const [bookAs, setBookAs] = useState('')

  const ti = todayIdx()
  const dates = WD.map((_, i) => addDaysISO(i - ti))
  const sc = sel ? classes.find(c => c.id === sel) : null
  const tName = id => trainers.find(t => t.id === id)?.name || '—'

  const saveClass = () => {
    if (!f.name.trim() || !f.trainerId) return toast('Class name and trainer are required', 'warn')
    dispatch({ type: 'ADD_CLASS', cls: { id: uid(), name: f.name.trim(), type: f.type, trainerId: f.trainerId, day: +f.day, time: f.time, dur: +f.dur, capacity: +f.capacity, roster: [] } })
    toast(`🗓️ ${f.name} added to the week`); setAdd(false)
  }

  return (
    <div className="page">
      <header className="phead">
        <div><h1 className="disp ptitle">CLASS SCHEDULE</h1><p className="psub">{classes.length} weekly sessions · tap a class to manage its roster.</p></div>
        <Btn v="primary" icon="plus" onClick={() => { setF({ ...emptyCls, trainerId: trainers[0]?.id || '' }); setAdd(true) }}>Add class</Btn>
      </header>

      <div className="chip-row">
        {TYPES.map(t => (
          <button key={t} className={`chip ${ft === t ? 'on' : ''}`} onClick={() => setFt(t)}>
            {t !== 'All' && <i style={{ background: TONE_HEX[TYPE_TONE[t]] }} />}{t}
          </button>
        ))}
      </div>

      <div className="sched-wrap card mt">
        <div className="sched">
          {WD.map((day, di) => {
            const dayClasses = classes.filter(c => c.day === di && (ft === 'All' || c.type === ft)).sort(byTime)
            return (
              <div className="sday" key={day}>
                <div className={`sday-h ${di === ti ? 'today' : ''}`}><b>{day}</b><span className="mono">{fmtShort(dates[di])}</span><em>{dayClasses.length}</em></div>
                {dayClasses.map(c => {
                  const tone = TYPE_TONE[c.type] || 'or'
                  const full = c.roster.length >= c.capacity
                  return (
                    <button className="sclass" key={c.id} style={{ borderLeft: `3px solid ${TONE_HEX[tone]}` }} onClick={() => { setSel(c.id); setBookAs('') }}>
                      <div className="sc-top"><span className="mono">{c.time}</span>{full && <Badge t="rd">full</Badge>}</div>
                      <b className="sc-name">{c.name}</b>
                      <span className="sc-meta">{tName(c.trainerId)} · {c.dur}m</span>
                      <Meter v={c.roster.length} max={c.capacity} t={full ? 'rd' : tone} h={4} />
                      <span className="sc-cap mono">{c.roster.length}/{c.capacity}</span>
                    </button>
                  )
                })}
                {dayClasses.length === 0 && <div className="sclass ghost">—</div>}
              </div>
            )
          })}
        </div>
      </div>

      {/* CLASS DETAIL */}
      {sc && (
        <Modal title={sc.name.toUpperCase()} sub={`${WD[sc.day]} ${fmtShort(dates[sc.day])} · ${sc.time} · ${sc.dur} min · ${sc.type} with ${tName(sc.trainerId)}`}
          onClose={() => setSel(null)} width={600} footer={<>
            <Btn v="danger" s="sm" icon="trash" onClick={() => { dispatch({ type: 'DELETE_CLASS', id: sc.id }); toast('Class removed', 'warn'); setSel(null) }}>Delete class</Btn>
            <Btn v="ghost" onClick={() => setSel(null)}>Close</Btn>
          </>}>
          <div className="sc-occ"><Meter v={sc.roster.length} max={sc.capacity} t={sc.roster.length >= sc.capacity ? 'rd' : 'or'} h={8} />
            <span className="mono">{sc.roster.length} / {sc.capacity} booked ({Math.round(sc.roster.length / sc.capacity * 100)}%)</span></div>
          <div className="form-grid one">
            <Field l="Book a member into this class">
              <div className="inline-form">
                <Select value={bookAs} onChange={e => setBookAs(e.target.value)}>
                  <option value="">Select member…</option>
                  {members.filter(m => m.status === 'active' && daysUntil(m.expires) >= 0 && !sc.roster.includes(m.id)).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </Select>
                <Btn v="primary" icon="plus" disabled={!bookAs || sc.roster.length >= sc.capacity}
                  onClick={() => { dispatch({ type: 'BOOK', cid: sc.id, mid: bookAs }); toast('📅 Booking confirmed'); setBookAs('') }}>Book</Btn>
              </div>
            </Field>
          </div>
          <span className="klabel">Roster</span>
          <div className="roster">
            {sc.roster.map(id => {
              const m = members.find(x => x.id === id)
              return (
                <div className="roster-item" key={id}>
                  <Avatar name={m?.name || '?'} size={28} /><span>{m?.name || 'Former member'}</span>
                  <Btn v="ghost" s="sm" icon="x" onClick={() => dispatch({ type: 'UNBOOK', cid: sc.id, mid: id })} />
                </div>
              )
            })}
            {sc.roster.length === 0 && <p className="mut sm">Nobody booked yet — be the first.</p>}
          </div>
        </Modal>
      )}

      {/* ADD CLASS */}
      {add && (
        <Modal title="ADD CLASS" sub="Slots into the weekly grid instantly." onClose={() => setAdd(false)} footer={<>
          <Btn v="ghost" onClick={() => setAdd(false)}>Cancel</Btn><Btn v="primary" icon="check" onClick={saveClass}>Add to schedule</Btn>
        </>}>
          <div className="form-grid">
            <Field l="Class name"><Input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="e.g. Power Spin" /></Field>
            <Field l="Type"><Select value={f.type} onChange={e => setF({ ...f, type: e.target.value })}>{TYPES.slice(1).map(t => <option key={t}>{t}</option>)}</Select></Field>
            <Field l="Trainer"><Select value={f.trainerId} onChange={e => setF({ ...f, trainerId: e.target.value })}>{trainers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</Select></Field>
            <Field l="Day"><Select value={f.day} onChange={e => setF({ ...f, day: e.target.value })}>{WD.map((d, i) => <option key={d} value={i}>{d}</option>)}</Select></Field>
            <Field l="Start time"><Input type="time" value={f.time} onChange={e => setF({ ...f, time: e.target.value })} /></Field>
            <Field l="Duration (min)"><Input type="number" min="15" step="15" value={f.dur} onChange={e => setF({ ...f, dur: e.target.value })} /></Field>
            <Field l="Capacity"><Input type="number" min="1" value={f.capacity} onChange={e => setF({ ...f, capacity: e.target.value })} /></Field>
          </div>
        </Modal>
      )}
    </div>
  )
}
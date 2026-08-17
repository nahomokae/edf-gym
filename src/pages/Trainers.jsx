import React, { useState } from 'react'
import { useApp } from '../store'
import { Icon, Btn, Avatar, Stars, Badge, Modal, Input, Field } from '../ui'
import { WD, uid, todayIdx, byTime, todayISO, addDaysISO } from '../helpers'

const blank = { name: '', spec: '', rating: '4.8', email: '' }

export default function Trainers() {
  const { state, dispatch, toast } = useApp()
  const { trainers, classes } = state
  const [fs, setFs] = useState('All')
  const [add, setAdd] = useState(false)
  const [f, setF] = useState(blank)

  const specs = ['All', ...new Set(trainers.flatMap(t => t.spec))]
  const ti = todayIdx()
  const list = trainers.filter(t => fs === 'All' || t.spec.includes(fs))
  const nextClass = t => classes.filter(c => c.trainerId === t.id).sort((a, b) => ((a.day - ti + 7) % 7) - ((b.day - ti + 7) % 7) || byTime(a, b))[0]

  const save = () => {
    if (!f.name.trim()) return toast('Trainer name required', 'warn')
    dispatch({ type: 'ADD_TRAINER', t: { id: uid(), name: f.name.trim(), spec: f.spec.split(',').map(s => s.trim()).filter(Boolean), rating: +f.rating || 4.5, email: f.email, phone: '—', years: 1, clients: 0, since: todayISO() } })
    toast(`🤝 ${f.name} joined the coaching team`); setAdd(false)
  }

  return (
    <div className="page">
      <header className="phead">
        <div><h1 className="disp ptitle">COACHING TEAM</h1><p className="psub">{trainers.length} coaches · {classes.length} sessions coached weekly</p></div>
        <Btn v="primary" icon="plus" onClick={() => { setF(blank); setAdd(true) }}>Add coach</Btn>
      </header>

      <div className="chip-row">
        {specs.map(s => <button key={s} className={`chip ${fs === s ? 'on' : ''}`} onClick={() => setFs(s)}>{s}</button>)}
      </div>

      <div className="trainer-grid mt">
        {list.map(t => {
          const nc = nextClass(t)
          const wk = classes.filter(c => c.trainerId === t.id).length
          return (
            <div className="card tcard" key={t.id}>
              <div className="tc-top"><Avatar name={t.name} size={54} />
                <div><h3 className="disp tc-name">{t.name}</h3><Stars r={t.rating} /> <span className="mut sm">{t.rating}</span></div>
              </div>
              <div className="tc-specs">{t.spec.map(s => <Badge key={s} t="or">{s}</Badge>)}</div>
              <div className="tc-stats">
                <div><b className="disp">{wk}</b><span>classes/wk</span></div>
                <div><b className="disp">{t.clients}</b><span>clients</span></div>
                <div><b className="disp">{t.years}y</b><span>coaching</span></div>
              </div>
              {nc && <div className="tc-next"><Icon n="calendar" s={14} /><span>Next: <b>{WD[nc.day]} {nc.time}</b> · {nc.name}</span></div>}
              <div className="tc-actions">
                <a className="btn b-soft bs-sm" href={`mailto:${t.email}`}><Icon n="mail" s={13} />Email</a>
                <Btn v="soft" s="sm" icon="calendar" onClick={() => toast(`📅 ${t.name}'s calendar opened (demo)`)}>Calendar</Btn>
              </div>
            </div>
          )
        })}
      </div>

      {add && (
        <Modal title="ADD COACH" onClose={() => setAdd(false)} footer={<>
          <Btn v="ghost" onClick={() => setAdd(false)}>Cancel</Btn><Btn v="primary" icon="check" onClick={save}>Add coach</Btn>
        </>}>
          <div className="form-grid">
            <Field l="Full name"><Input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="Alex Strong" /></Field>
            <Field l="Specialties (comma separated)"><Input value={f.spec} onChange={e => setF({ ...f, spec: e.target.value })} placeholder="HIIT, Strength" /></Field>
            <Field l="Rating (0–5)"><Input type="number" step="0.1" min="0" max="5" value={f.rating} onChange={e => setF({ ...f, rating: e.target.value })} /></Field>
            <Field l="Email"><Input value={f.email} onChange={e => setF({ ...f, email: e.target.value })} placeholder="alex@edf.fit" /></Field>
          </div>
        </Modal>
      )}
    </div>
  )
}
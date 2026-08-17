import React, { useState } from 'react'
import { useApp } from '../store'
import { Icon, Btn, Badge, Modal, Input, Select, Field, TextArea, Empty } from '../ui'
import { todayISO, fmtDate, daysUntil, uid } from '../helpers'

const META = { ok: ['In service', 'li'], maintenance: ['Maintenance', 'go'], out: ['Out of order', 'rd'] }
const blank = { name: '', zone: '', status: 'ok' }

export default function Equipment() {
  const { state, dispatch, toast } = useApp()
  const { equipment } = state
  const [zone, setZone] = useState('All')
  const [add, setAdd] = useState(false)
  const [note, setNote] = useState(null)
  const [noteText, setNoteText] = useState('')
  const [f, setF] = useState(blank)

  const zones = ['All', ...new Set(equipment.map(e => e.zone))]
  const list = equipment.filter(e => zone === 'All' || e.zone === zone)
  const count = s => equipment.filter(e => e.status === s).length

  const setStatus = (e, s) => {
    dispatch({ type: 'EQUIP', id: e.id, patch: { status: s, ...(s === 'ok' ? { lastService: todayISO() } : {}) } })
    toast(`🔧 ${e.name} → ${META[s][0]}`, s === 'ok' ? 'ok' : 'warn')
  }

  return (
    <div className="page">
      <header className="phead">
        <div><h1 className="disp ptitle">EQUIPMENT & FACILITY</h1><p className="psub">{equipment.length} assets tracked across {zones.length - 1} zones.</p></div>
        <Btn v="primary" icon="plus" onClick={() => { setF(blank); setAdd(true) }}>Add equipment</Btn>
      </header>

      <div className="chip-row">
        {zones.map(z => <button key={z} className={`chip ${zone === z ? 'on' : ''}`} onClick={() => setZone(z)}>{z}</button>)}
        <span className="chip-gap" />
        <Badge t="li" dot>{count('ok')} in service</Badge>
        <Badge t="go" dot>{count('maintenance')} maintenance</Badge>
        <Badge t="rd" dot>{count('out')} out of order</Badge>
      </div>

      <div className="card pad0 mt">
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Asset</th><th>Zone</th><th>Status</th><th>Last service</th><th>Next due</th><th>Notes</th><th className="ta-r">Actions</th></tr></thead>
            <tbody>
              {list.map(e => {
                const dd = daysUntil(e.nextDue)
                return (
                  <tr key={e.id}>
                    <td><b>{e.name}</b></td>
                    <td className="mut">{e.zone}</td>
                    <td><Badge t={META[e.status][1]} dot>{META[e.status][0]}</Badge></td>
                    <td>{fmtDate(e.lastService)}</td>
                    <td><span className={dd < 0 ? 'urgent' : ''}>{fmtDate(e.nextDue)}</span>{dd < 0 && <em className="dd"> · {-dd}d overdue</em>}</td>
                    <td className="mut">{e.notes.length ? `${e.notes.length} note${e.notes.length > 1 ? 's' : ''}` : '—'}</td>
                    <td className="ta-r">
                      <Select className="sel-sm" value={e.status} onChange={ev => setStatus(e, ev.target.value)}>
                        <option value="ok">In service</option><option value="maintenance">Maintenance</option><option value="out">Out of order</option>
                      </Select>
                      <Btn v="ghost" s="sm" icon="pencil" title="Log note" onClick={() => { setNote(e); setNoteText('') }} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {list.length === 0 && <Empty icon="wrench" text="No equipment in this zone." />}
        </div>
      </div>

      {note && (
        <Modal title={`LOG NOTE · ${note.name.toUpperCase()}`} onClose={() => setNote(null)} width={480} footer={<>
          <Btn v="ghost" onClick={() => setNote(null)}>Cancel</Btn>
          <Btn v="primary" icon="check" onClick={() => { dispatch({ type: 'EQUIP', id: note.id, patch: { notes: [{ at: todayISO(), text: noteText.trim() }, ...note.notes] } }); toast('📝 Note logged'); setNote(null) }}>Save note</Btn>
        </>}>
          {note.notes.length > 0 && <div className="note-history">{note.notes.map((n, i) => <p key={i}><span className="mono">{fmtDate(n.at)}</span> — {n.text}</p>)}</div>}
          <Field l="New note"><TextArea value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="e.g. Belt replaced, tension calibrated…" /></Field>
        </Modal>
      )}

      {add && (
        <Modal title="ADD EQUIPMENT" onClose={() => setAdd(false)} footer={<>
          <Btn v="ghost" onClick={() => setAdd(false)}>Cancel</Btn>
          <Btn v="primary" icon="check" onClick={() => {
            if (!f.name.trim()) return toast('Name required', 'warn')
            dispatch({ type: 'ADD_EQUIP', eq: { id: uid(), name: f.name.trim(), zone: f.zone.trim() || 'Main Floor', status: f.status, lastService: todayISO(), nextDue: todayISO(), notes: [] } })
            toast(`🏗️ ${f.name} added`); setAdd(false)
          }}>Add asset</Btn>
        </>}>
          <div className="form-grid">
            <Field l="Name"><Input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="e.g. Treadmill T-04" /></Field>
            <Field l="Zone"><Input value={f.zone} onChange={e => setF({ ...f, zone: e.target.value })} placeholder="e.g. Cardio Deck" /></Field>
            <Field l="Initial status"><Select value={f.status} onChange={e => setF({ ...f, status: e.target.value })}><option value="ok">In service</option><option value="maintenance">Maintenance</option></Select></Field>
          </div>
        </Modal>
      )}
    </div>
  )
}
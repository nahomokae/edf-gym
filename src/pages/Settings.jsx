import React, { useEffect, useState } from 'react'
import { useApp } from '../store'
import { Icon, Btn, Badge, Modal, Input, Field } from '../ui'
import { download } from '../helpers'

const ACCENTS = [['ember', '#ff7a2f'], ['volt', '#b6f04a'], ['ice', '#45c4ff'], ['punch', '#ff5d8f']]

export default function Settings() {
  const { state, dispatch, toast, params, navigate } = useApp()
  const { gym } = state
  const [g, setG] = useState({ ...gym, plans: { ...gym.plans } })
  const [resetOpen, setResetOpen] = useState(false)

  useEffect(() => { if (params.confirmReset) setResetOpen(true) }, [params])

  const save = () => { dispatch({ type: 'GYM', patch: { ...g, capacity: +g.capacity, plans: { Basic: +g.plans.Basic, Pro: +g.plans.Pro, Elite: +g.plans.Elite } } }); toast('⚙️ Settings saved') }
  const sizeKB = Math.round(JSON.stringify(state).length / 1024)

  return (
    <div className="page">
      <header className="phead">
        <div><h1 className="disp ptitle">SETTINGS</h1><p className="psub">Gym profile, pricing, appearance and data controls.</p></div>
        <Btn v="primary" icon="check" onClick={save}>Save changes</Btn>
      </header>

      <div className="g12">
        <div className="card c6">
          <div className="card-t"><span>Gym profile</span></div>
          <div className="form-grid">
            <Field l="Gym name"><Input value={g.name} onChange={e => setG({ ...g, name: e.target.value })} /></Field>
            <Field l="Tagline"><Input value={g.tagline} onChange={e => setG({ ...g, tagline: e.target.value })} /></Field>
            <Field l="Max capacity"><Input type="number" value={g.capacity} onChange={e => setG({ ...g, capacity: e.target.value })} /></Field>
            <Field l="Currency symbol"><Input value={g.currency} maxLength={2} onChange={e => setG({ ...g, currency: e.target.value })} /></Field>
            <Field l="Opens"><Input type="time" value={g.open} onChange={e => setG({ ...g, open: e.target.value })} /></Field>
            <Field l="Closes"><Input type="time" value={g.close} onChange={e => setG({ ...g, close: e.target.value })} /></Field>
          </div>
        </div>

        <div className="card c6">
          <div className="card-t"><span>Plan pricing · per month</span></div>
          <div className="form-grid">
            <Field l="Basic ($)"><Input type="number" value={g.plans.Basic} onChange={e => setG({ ...g, plans: { ...g.plans, Basic: e.target.value } })} /></Field>
            <Field l="Pro ($)"><Input type="number" value={g.plans.Pro} onChange={e => setG({ ...g, plans: { ...g.plans, Pro: e.target.value } })} /></Field>
            <Field l="Elite ($)"><Input type="number" value={g.plans.Elite} onChange={e => setG({ ...g, plans: { ...g.plans, Elite: e.target.value } })} /></Field>
          </div>
          <div className="card-t mt2"><span>Appearance · accent</span></div>
          <div className="accent-row">
            {ACCENTS.map(([key, hex]) => (
              <button key={key} className={`accent ${gym.accent === key ? 'on' : ''}`} style={{ background: hex }}
                onClick={() => { dispatch({ type: 'GYM', patch: { accent: key } }); toast(`🎨 Accent → ${key}`) }} title={key} />
            ))}
          </div>
        </div>

        <div className="card c6">
          <div className="card-t"><span>Data controls</span><Badge t="sk">{sizeKB} KB in localStorage</Badge></div>
          <div className="data-actions">
            <Btn v="soft" icon="download" onClick={() => { download('edf-gym-data.json', JSON.stringify(state, null, 2)); toast('📦 Exported full dataset') }}>Export JSON backup</Btn>
            <Btn v="danger" icon="refresh" onClick={() => setResetOpen(true)}>Reset demo data</Btn>
          </div>
          <p className="mut sm">Everything persists locally in your browser. In production, swap the store layer for your REST/GraphQL API — the reducer actions map 1:1 to endpoints.</p>
        </div>

        <div className="card c6">
          <div className="card-t"><span>Shortcuts & about</span></div>
          <div className="short-list">
            <div><kbd className="kbd">⌘/Ctrl + K</kbd><span>Command palette</span></div>
            <div><kbd className="kbd">Esc</kbd><span>Close any modal / drawer</span></div>
            <div><kbd className="kbd">↵</kbd><span>Execute palette selection</span></div>
          </div>
          <p className="mut sm mt2">EDF GYM · Iron OS v1.0 — React 18, zero UI dependencies, hand-built SVG charts.</p>
        </div>
      </div>

      {resetOpen && (
        <Modal title="RESET ALL DATA?" width={440} onClose={() => setResetOpen(false)} footer={<>
          <Btn v="ghost" onClick={() => setResetOpen(false)}>Cancel</Btn>
          <Btn v="danger" icon="refresh" onClick={() => { dispatch({ type: 'RESET' }); setResetOpen(false); toast('♻️ Fresh demo data loaded'); navigate('dashboard') }}>Yes, reset everything</Btn>
        </>}>
          <p>This wipes all changes and restores the original demo dataset. This cannot be undone.</p>
        </Modal>
      )}
    </div>
  )
}
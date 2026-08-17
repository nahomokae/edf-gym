import React, { useEffect, useMemo, useState } from 'react'
import { useApp } from '../store'
import { Icon, Btn, Badge, Modal, Select, Field, Meter, Empty } from '../ui'
import { todayISO, money, fmtDate } from '../helpers'

const STAT = { paid: ['li', '✓ paid'], pending: ['go', '⏳ pending'], overdue: ['rd', '⚠ overdue'] }

export default function Billing() {
  const { state, dispatch, toast, params } = useApp()
  const { invoices, members, gym } = state
  const [fs, setFs] = useState('all')
  const [q, setQ] = useState('')
  const [sale, setSale] = useState(false)
  const [f, setF] = useState({ mid: '', plan: 'Pro', months: '1' })

  useEffect(() => { if (params.modal === 'sale') setSale(true) }, [params])

  const month = todayISO().slice(0, 7)
  const active = members.filter(m => m.status === 'active')
  const mrr = active.reduce((a, m) => a + gym.plans[m.plan], 0)
  const collected = invoices.filter(i => i.status === 'paid' && i.date.startsWith(month)).reduce((a, i) => a + i.amount, 0)
  const pending = invoices.filter(i => i.status === 'pending')
  const overdue = invoices.filter(i => i.status === 'overdue')
  const sum = arr => arr.reduce((a, i) => a + i.amount, 0)

  const list = useMemo(() => invoices
    .filter(i => fs === 'all' || i.status === fs)
    .filter(i => (i.id + i.member + i.plan).toLowerCase().includes(q.toLowerCase())), [invoices, fs, q])

  const planCounts = p => active.filter(m => m.plan === p).length
  const popular = ['Basic', 'Pro', 'Elite'].sort((a, b) => planCounts(b) - planCounts(a))[0]

  const makeSale = () => {
    if (!f.mid) return toast('Pick a member first', 'warn')
    const m = members.find(x => x.id === f.mid)
    dispatch({ type: 'ADD_SALE', mid: f.mid, plan: f.plan, months: +f.months })
    toast(`💳 ${m.name} · ${f.plan} ${f.months}mo — ${money(gym.plans[f.plan] * f.months, gym.currency)}`)
    setSale(false)
  }

  return (
    <div className="page">
      <header className="phead">
        <div><h1 className="disp ptitle">BILLING & REVENUE</h1><p className="psub">Plans, invoices and collections — all in one ledger.</p></div>
        <Btn v="primary" icon="card" onClick={() => setSale(true)}>Record sale</Btn>
      </header>

      <div className="g12">
        <div className="card kpi c3"><span className="klabel">Monthly recurring</span><b className="disp kval">{money(mrr, gym.currency)}</b><span className="khint">{active.length} active subscriptions</span></div>
        <div className="card kpi c3"><span className="klabel">Collected · {new Date().toLocaleString(undefined, { month: 'long' })}</span><b className="disp kval">{money(collected, gym.currency)}</b><span className="khint">{invoices.filter(i => i.status === 'paid' && i.date.startsWith(month)).length} payments</span></div>
        <div className="card kpi c3"><span className="klabel">Pending</span><b className="disp kval">{money(sum(pending), gym.currency)}</b><span className="khint">{pending.length} invoices awaiting</span></div>
        <div className="card kpi c3"><span className="klabel">Overdue</span><b className="disp kval" style={{ color: 'var(--rd)' }}>{money(sum(overdue), gym.currency)}</b><span className="khint">{overdue.length} need chasing</span></div>
      </div>

      <div className="plans mt">
        {['Basic', 'Pro', 'Elite'].map(p => (
          <div className={`card plan ${p === popular ? 'pop' : ''}`} key={p}>
            {p === popular && <span className="pop-tag">★ MOST POPULAR</span>}
            <span className="disp plan-name">{p}</span>
            <div className="plan-price"><b className="disp">{money(gym.plans[p], gym.currency)}</b><span>/month</span></div>
            <Meter v={planCounts(p)} max={Math.max(active.length, 1)} t={p === 'Elite' ? 'li' : p === 'Pro' ? 'or' : 'sk'} />
            <span className="khint">{planCounts(p)} active subs</span>
          </div>
        ))}
      </div>

      <div className="toolbar card mt">
        <div className="chip-row sm">
          {['all', 'paid', 'pending', 'overdue'].map(s => (
            <button key={s} className={`chip ${fs === s ? 'on' : ''}`} onClick={() => setFs(s)}>{s}</button>
          ))}
        </div>
        <div className="searchbox grow"><Icon n="search" s={15} /><input placeholder="Search invoice, member, plan…" value={q} onChange={e => setQ(e.target.value)} /></div>
      </div>

      <div className="card pad0 mt">
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Invoice</th><th>Member</th><th>Plan</th><th>Date</th><th>Amount</th><th>Status</th><th className="ta-r">Actions</th></tr></thead>
            <tbody>
              {list.map(i => (
                <tr key={i.id}>
                  <td className="mono">{i.id}<div className="mut sm">{i.note}</div></td>
                  <td><b>{i.member}</b></td>
                  <td><Badge t={i.plan === 'Elite' ? 'li' : i.plan === 'Pro' ? 'or' : 'sk'}>{i.plan}</Badge></td>
                  <td>{fmtDate(i.date)}</td>
                  <td className="mono"><b>{money(i.amount, gym.currency)}</b></td>
                  <td><Badge t={STAT[i.status][0]}>{STAT[i.status][1]}</Badge></td>
                  <td className="ta-r">
                    {i.status !== 'paid' && <Btn v="soft" s="sm" icon="check" onClick={() => { dispatch({ type: 'SET_INVOICE', id: i.id, status: 'paid' }); toast(`✅ ${i.id} marked paid`) }}>Mark paid</Btn>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <Empty icon="card" text="No invoices match." />}
        </div>
      </div>

      {sale && (
        <Modal title="RECORD A SALE" sub="Creates a paid invoice and extends the membership." onClose={() => setSale(false)} width={480} footer={<>
          <Btn v="ghost" onClick={() => setSale(false)}>Cancel</Btn>
          <Btn v="primary" icon="card" onClick={makeSale}>Charge {f.mid ? money(gym.plans[f.plan] * +f.months, gym.currency) : '—'}</Btn>
        </>}>
          <div className="form-grid one">
            <Field l="Member"><Select value={f.mid} onChange={e => setF({ ...f, mid: e.target.value })}>
              <option value="">Select member…</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.name} · {m.plan}</option>)}
            </Select></Field>
            <div className="form-grid">
              <Field l="Plan"><Select value={f.plan} onChange={e => setF({ ...f, plan: e.target.value })}><option>Basic</option><option>Pro</option><option>Elite</option></Select></Field>
              <Field l="Months"><Select value={f.months} onChange={e => setF({ ...f, months: e.target.value })}><option>1</option><option>3</option><option>6</option><option>12</option></Select></Field>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
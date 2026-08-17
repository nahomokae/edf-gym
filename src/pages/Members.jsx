import React, { useEffect, useMemo, useState } from 'react'
import { useApp } from '../store'
import { Icon, Btn, Badge, Avatar, Modal, Drawer, Input, Select, Field, Meter, Empty } from '../ui'
import { Spark } from '../charts'
import { uid, todayISO, addDaysISO, daysUntil, fmtDate, money } from '../helpers'

const disp = m => m.status === 'frozen' ? ['frozen', 'sk'] : daysUntil(m.expires) < 0 ? ['expired', 'rd'] : ['active', 'li']
const blank = { name: '', email: '', phone: '', plan: 'Pro', months: '1', status: 'active' }

export default function Members() {
  const { state, dispatch, toast, params, navigate } = useApp()
  const { members, log, gym, invoices } = state
  const [q, setQ] = useState('')
  const [fs, setFs] = useState('all')
  const [fp, setFp] = useState('all')
  const [sort, setSort] = useState('name')
  const [view, setView] = useState(null)
  const [edit, setEdit] = useState(null)   // member object | 'new'
  const [del, setDel] = useState(null)
  const [f, setF] = useState(blank)
  const [err, setErr] = useState('')

  useEffect(() => {
    if (params.open) setView(params.open)
    if (params.modal === 'add') { setF(blank); setEdit('new') }
  }, [params])

  const list = useMemo(() => {
    let l = members.filter(m => (m.name + m.email).toLowerCase().includes(q.toLowerCase()))
    if (fs !== 'all') l = l.filter(m => disp(m)[0] === fs)
    if (fp !== 'all') l = l.filter(m => m.plan === fp)
    return l.sort((a, b) =>
      sort === 'name' ? a.name.localeCompare(b.name) :
      sort === 'expiry' ? daysUntil(a.expires) - daysUntil(b.expires) :
      sort === 'visits' ? b.visits - a.visits : b.streak - a.streak)
  }, [members, q, fs, fp, sort])

  const vm = view ? members.find(m => m.id === view) : null
  const inside = id => log.some(l => l.memberId === id && l.day === todayISO() && !l.out)

  const openNew = () => { setF(blank); setErr(''); setEdit('new') }
  const openEdit = m => { setF({ ...blank, ...m }); setErr(''); setEdit(m) }

  const save = () => {
    if (!f.name.trim() || !/.+@.+\./.test(f.email)) return setErr('A name and a valid email are required.')
    if (edit === 'new') {
      const id = uid(), months = +f.months
      const member = { id, name: f.name.trim(), email: f.email, phone: f.phone, plan: f.plan, status: 'active', joined: todayISO(), expires: addDaysISO(months * 30), visits: 0, streak: 0, lastIn: null, history: Array(12).fill(0) }
      const invoice = { id: 'INV-' + (2400 + Math.floor(Math.random() * 7000)), memberId: id, member: member.name, plan: f.plan, amount: gym.plans[f.plan] * months, date: todayISO(), status: 'paid', note: `Signup · ${months} mo` }
      dispatch({ type: 'ADD_MEMBER', member, invoice })
      toast(`🎉 ${member.name} joined on ${f.plan}!`)
      setEdit(null); setView(id)
    } else {
      dispatch({ type: 'UPDATE_MEMBER', member: { id: edit.id, name: f.name, email: f.email, phone: f.phone, plan: f.plan, status: f.status } })
      toast('✅ Member updated')
      setEdit(null)
    }
  }

  const checkIn = m => {
    if (inside(m.id)) return toast(`${m.name} is already in the gym`, 'warn')
    dispatch({ type: 'CHECK_IN', id: m.id }); toast(`⚡ ${m.name} checked in`)
  }
  const renew = (m, months) => { dispatch({ type: 'RENEW', id: m.id, months }); toast(`💳 ${m.name} renewed +${months} mo`) }

  return (
    <div className="page">
      <header className="phead">
        <div><h1 className="disp ptitle">MEMBERS</h1><p className="psub">{members.length} total · {members.filter(m => disp(m)[0] === 'active').length} active on the floor</p></div>
        <Btn v="primary" icon="plus" onClick={openNew}>Add member</Btn>
      </header>

      <div className="toolbar card">
        <div className="searchbox grow"><Icon n="search" s={15} /><input placeholder="Search name or email…" value={q} onChange={e => setQ(e.target.value)} /></div>
        <Select value={fs} onChange={e => setFs(e.target.value)}>
          <option value="all">All statuses</option><option value="active">Active</option><option value="frozen">Frozen</option><option value="expired">Expired</option>
        </Select>
        <Select value={fp} onChange={e => setFp(e.target.value)}>
          <option value="all">All plans</option><option>Basic</option><option>Pro</option><option>Elite</option>
        </Select>
        <Select value={sort} onChange={e => setSort(e.target.value)}>
          <option value="name">Sort · Name</option><option value="expiry">Sort · Expiry</option><option value="visits">Sort · Visits</option><option value="streak">Sort · Streak</option>
        </Select>
      </div>

      <div className="card pad0 mt">
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Member</th><th>Plan</th><th>Status</th><th>Expires</th><th>Visits</th><th>Streak</th><th className="ta-r">Actions</th></tr></thead>
            <tbody>
              {list.map(m => {
                const [label, tone] = disp(m)
                const dd = daysUntil(m.expires)
                return (
                  <tr key={m.id} className="clickable" onClick={() => setView(m.id)}>
                    <td><div className="cell-user"><Avatar name={m.name} size={34} /><div><b>{m.name}</b><span className="mut">{m.email}</span></div></div></td>
                    <td><Badge t={m.plan === 'Elite' ? 'li' : m.plan === 'Pro' ? 'or' : 'sk'}>{m.plan}</Badge></td>
                    <td><Badge t={tone} dot>{label}</Badge></td>
                    <td><span className={dd <= 7 ? 'urgent' : ''}>{fmtDate(m.expires)}</span>{dd >= 0 && dd <= 7 && <em className="dd"> · {dd}d</em>}</td>
                    <td className="mono">{m.visits}</td>
                    <td>{m.streak > 0 ? <span className="streak-flame"><Icon n="flame" s={13} />{m.streak}d</span> : <span className="mut">—</span>}</td>
                    <td className="ta-r" onClick={e => e.stopPropagation()}>
                      <Btn v="ghost" s="sm" icon="bolt" title="Check in" onClick={() => checkIn(m)} />
                      <Btn v="ghost" s="sm" icon="pencil" title="Edit" onClick={() => openEdit(m)} />
                      <Btn v="ghost" s="sm" icon="trash" title="Delete" className="danger-hov" onClick={() => setDel(m)} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {list.length === 0 && <Empty text="No members match your filters." />}
        </div>
      </div>

      {/* ---------- DETAIL DRAWER ---------- */}
      {vm && (
        <Drawer onClose={() => setView(null)}>
          <div className="dr-head">
            <Avatar name={vm.name} size={62} />
            <div><h2 className="disp dr-name">{vm.name}</h2>
              <div className="dr-badges"><Badge t={disp(vm)[1]} dot>{disp(vm)[0]}</Badge><Badge t={vm.plan === 'Elite' ? 'li' : vm.plan === 'Pro' ? 'or' : 'sk'}>{vm.plan}</Badge></div>
            </div>
            <Btn v="ghost" s="sm" icon="x" onClick={() => setView(null)} className="dr-x" />
          </div>
          <div className="dr-contact">
            <span><Icon n="mail" s={13} />{vm.email}</span>
            <span><Icon n="phone" s={13} />{vm.phone}</span>
          </div>
          <div className="dr-stats">
            <div><b className="disp">{vm.visits}</b><span>visits</span></div>
            <div><b className="disp">{vm.streak}d</b><span>streak 🔥</span></div>
            <div><b className="disp">{Math.max(daysUntil(vm.expires), 0)}</b><span>days left</span></div>
          </div>
          <div className="dr-block"><span className="klabel">Weekly visits · last 12 weeks</span><Spark data={vm.history} w={340} h={54} tone="var(--or)" /></div>
          <div className="dr-block"><span className="klabel">Invoices</span>
            {invoices.filter(i => i.memberId === vm.id).slice(0, 4).map(i => (
              <div className="mini-inv" key={i.id}><span className="mono">{i.id}</span><span>{i.note}</span><b>{money(i.amount, gym.currency)}</b><Badge t={i.status === 'paid' ? 'li' : i.status === 'pending' ? 'go' : 'rd'}>{i.status}</Badge></div>
            ))}
            {invoices.filter(i => i.memberId === vm.id).length === 0 && <p className="mut sm">No invoices yet.</p>}
          </div>
          <div className="dr-actions">
            <Btn v="primary" icon="bolt" disabled={inside(vm.id)} onClick={() => checkIn(vm)}>{inside(vm.id) ? 'In the gym' : 'Check in'}</Btn>
            <Btn v="soft" icon="refresh" onClick={() => renew(vm, 1)}>Renew +1mo</Btn>
            <Btn v="soft" onClick={() => renew(vm, 3)}>+3mo</Btn>
            <Btn v="line" icon="pencil" onClick={() => openEdit(vm)}>Edit</Btn>
            <Btn v="danger" icon="trash" onClick={() => setDel(vm)}>Delete</Btn>
          </div>
        </Drawer>
      )}

      {/* ---------- ADD / EDIT MODAL ---------- */}
      {edit && (
        <Modal title={edit === 'new' ? 'ADD MEMBER' : 'EDIT MEMBER'} sub={edit === 'new' ? 'Creates profile + signup invoice.' : `Editing ${edit.name}`}
          onClose={() => setEdit(null)} footer={<>
            <Btn v="ghost" onClick={() => setEdit(null)}>Cancel</Btn>
            <Btn v="primary" icon="check" onClick={save}>{edit === 'new' ? 'Create member' : 'Save changes'}</Btn>
          </>}>
          <div className="form-grid">
            <Field l="Full name" err={err && !f.name.trim() ? 'Required' : ''}><Input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="Jordan Blake" /></Field>
            <Field l="Email" err={err && !/.+@.+\./.test(f.email) ? 'Valid email required' : ''}><Input value={f.email} onChange={e => setF({ ...f, email: e.target.value })} placeholder="jordan@mail.com" /></Field>
            <Field l="Phone"><Input value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} placeholder="+1 555…" /></Field>
            <Field l="Plan"><Select value={f.plan} onChange={e => setF({ ...f, plan: e.target.value })}><option>Basic</option><option>Pro</option><option>Elite</option></Select></Field>
            {edit === 'new' && <Field l="Prepaid months"><Select value={f.months} onChange={e => setF({ ...f, months: e.target.value })}><option>1</option><option>3</option><option>6</option><option>12</option></Select></Field>}
            {edit !== 'new' && <Field l="Status"><Select value={f.status} onChange={e => setF({ ...f, status: e.target.value })}><option value="active">Active</option><option value="frozen">Frozen</option></Select></Field>}
          </div>
          {err && <p className="ferr block">{err}</p>}
        </Modal>
      )}

      {/* ---------- DELETE CONFIRM ---------- */}
      {del && (
        <Modal title="REMOVE MEMBER?" width={440} onClose={() => setDel(null)} footer={<>
          <Btn v="ghost" onClick={() => setDel(null)}>Keep member</Btn>
          <Btn v="danger" icon="trash" onClick={() => { dispatch({ type: 'DELETE_MEMBER', id: del.id }); toast(`${del.name} removed`, 'warn'); setDel(null); setView(null) }}>Yes, remove</Btn>
        </>}>
          <p><b>{del.name}</b> will be removed from rosters and the member list. Their invoice history stays for accounting.</p>
        </Modal>
      )}
    </div>
  )
}
import React, { createContext, useContext, useReducer, useEffect, useMemo, useState, useCallback } from 'react'
import { makeSeed } from './seed'
import { uid, todayISO, addDaysISO } from './helpers'

const KEY = 'edf-gym-os-v1'
const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)
const act = t => ({ id: uid(), text: t, at: new Date().toISOString() })
const push = (s, t) => [act(t), ...s.activity].slice(0, 40)

function reducer(s, a) {
  switch (a.type) {
    case 'CHECK_IN': {
      const m = s.members.find(x => x.id === a.id); if (!m) return s
      const t = todayISO()
      if (s.log.some(l => l.day === t && l.memberId === a.id && !l.out)) return s
      const streak = m.lastIn === t ? m.streak || 0 : (m.lastIn === addDaysISO(-1) ? (m.streak || 0) + 1 : 1)
      return {
        ...s,
        log: [{ id: uid(), memberId: a.id, day: t, at: new Date().toISOString(), out: null }, ...s.log],
        members: s.members.map(x => x.id === a.id ? { ...x, lastIn: t, streak, visits: (x.visits || 0) + 1 } : x),
        activity: push(s, `⚡ ${m.name} checked in`),
      }
    }
    case 'CHECK_OUT': {
      const t = todayISO()
      return { ...s, log: s.log.map(l => l.memberId === a.id && l.day === t && !l.out ? { ...l, out: new Date().toISOString() } : l) }
    }
    case 'GUEST_IN':
      return { ...s, log: [{ id: uid(), guest: a.name, day: todayISO(), at: new Date().toISOString(), out: null }, ...s.log], activity: push(s, `🎟️ Guest ${a.name} checked in`) }
    case 'ADD_MEMBER':
      return { ...s, members: [a.member, ...s.members], invoices: [a.invoice, ...s.invoices], activity: push(s, `🎉 New member: ${a.member.name}`) }
    case 'UPDATE_MEMBER':
      return { ...s, members: s.members.map(m => m.id === a.member.id ? { ...m, ...a.member } : m) }
    case 'DELETE_MEMBER':
      return { ...s, members: s.members.filter(m => m.id !== a.id), classes: s.classes.map(c => ({ ...c, roster: c.roster.filter(r => r !== a.id) })) }
    case 'RENEW': {
      const m = s.members.find(x => x.id === a.id); if (!m) return s
      const base = Math.max(todayISO(), m.expires || todayISO())
      const expires = addDaysISO(a.months * 30, new Date(base + 'T00:00'))
      const amount = (s.gym.plans[m.plan] || 49) * a.months
      const invoice = { id: 'INV-' + (2400 + Math.floor(Math.random() * 7000)), memberId: m.id, member: m.name, plan: m.plan, amount, date: todayISO(), status: 'paid', note: `Renewal · ${a.months} mo` }
      return { ...s, members: s.members.map(x => x.id === a.id ? { ...x, expires, status: 'active' } : x), invoices: [invoice, ...s.invoices], activity: push(s, `💳 ${m.name} renewed ${m.plan} (+${a.months} mo)`) }
    }
    case 'ADD_SALE': {
      const m = s.members.find(x => x.id === a.mid); if (!m) return s
      const base = Math.max(todayISO(), m.expires || todayISO())
      const expires = addDaysISO(a.months * 30, new Date(base + 'T00:00'))
      const amount = (s.gym.plans[a.plan] || 0) * a.months
      const invoice = { id: 'INV-' + (2400 + Math.floor(Math.random() * 7000)), memberId: m.id, member: m.name, plan: a.plan, amount, date: todayISO(), status: 'paid', note: `New sale · ${a.months} mo` }
      return { ...s, members: s.members.map(x => x.id === a.mid ? { ...x, plan: a.plan, expires, status: 'active' } : x), invoices: [invoice, ...s.invoices], activity: push(s, `💳 ${m.name} · ${a.plan} ${a.months}mo — $${amount}`) }
    }
    case 'BOOK': {
      const c = s.classes.find(x => x.id === a.cid)
      if (!c || c.roster.includes(a.mid) || c.roster.length >= c.capacity) return s
      const name = s.members.find(m => m.id === a.mid)?.name || 'Member'
      return { ...s, classes: s.classes.map(x => x.id === a.cid ? { ...x, roster: [...x.roster, a.mid] } : x), activity: push(s, `📅 ${name} booked ${c.name}`) }
    }
    case 'UNBOOK':
      return { ...s, classes: s.classes.map(c => c.id === a.cid ? { ...c, roster: c.roster.filter(r => r !== a.mid) } : c) }
    case 'ADD_CLASS':
      return { ...s, classes: [...s.classes, a.cls], activity: push(s, `🗓️ New class: ${a.cls.name}`) }
    case 'DELETE_CLASS':
      return { ...s, classes: s.classes.filter(c => c.id !== a.id) }
    case 'ADD_TRAINER':
      return { ...s, trainers: [...s.trainers, a.t], activity: push(s, `🤝 New coach: ${a.t.name}`) }
    case 'SET_INVOICE':
      return { ...s, invoices: s.invoices.map(i => i.id === a.id ? { ...i, status: a.status } : i) }
    case 'EQUIP':
      return { ...s, equipment: s.equipment.map(e => e.id === a.id ? { ...e, ...a.patch } : e) }
    case 'ADD_EQUIP':
      return { ...s, equipment: [a.eq, ...s.equipment], activity: push(s, `🏗️ New equipment: ${a.eq.name}`) }
    case 'GYM':
      return { ...s, gym: { ...s.gym, ...a.patch } }
    case 'RESET':
      return makeSeed()
    default: return s
  }
}

function init() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) { const p = JSON.parse(raw); if (p && p.members && p.gym) return p }
  } catch (e) { /* corrupted storage → reseed */ }
  return makeSeed()
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, init)
  const [page, setPage] = useState('dashboard')
  const [params, setParams] = useState({})
  const [user, setUser] = useState(() => localStorage.getItem('edf-user') || '')
  const [toasts, setToasts] = useState([])

  const toast = useCallback((msg, tone = 'ok') => {
    const id = uid()
    setToasts(t => [...t, { id, msg, tone }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3800)
  }, [])

  const navigate = useCallback((p, pr = {}) => { setPage(p); setParams(pr); window.scrollTo({ top: 0 }) }, [])

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch (e) { } }, [state])
  useEffect(() => { document.documentElement.dataset.accent = state.gym.accent || 'ember' }, [state.gym.accent])

  const value = useMemo(() => ({ state, dispatch, page, params, navigate, user, setUser, toast, toasts }),
    [state, page, params, user, toasts, navigate, toast])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
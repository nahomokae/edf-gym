import React, { useEffect, useState } from 'react'
import { useApp } from '../store'
import { Icon, Btn, Input, Field } from '../ui'

const WORDS = ['STRENGTH', 'DISCIPLINE', 'MOMENTUM', 'COMMUNITY']

export default function Login() {
  const { setUser, toast } = useApp()
  const [email, setEmail] = useState('coach@edf.fit')
  const [pass, setPass] = useState('demo1234')
  const [w, setW] = useState(0)

  useEffect(() => { const t = setInterval(() => setW(x => (x + 1) % WORDS.length), 2200); return () => clearInterval(t) }, [])

  const enter = () => {
    if (!email || !pass) return toast('Enter any email + password to continue', 'warn')
    localStorage.setItem('edf-user', 'Coach Alex')
    setUser('Coach Alex')
    toast('Welcome back, Coach 💪')
  }

  return (
    <div className="login">
      <div className="login-brand">
        <div className="lb-top">
          <div className="brand-badge xl">E</div>
          <div><div className="disp lb-name">EDF GYM</div><div className="lb-tag">IRON OS · v1.0</div></div>
        </div>
        <h1 className="disp lb-hero">TRAIN.<br />TRACK.<br /><span className="lb-accent">{WORDS[w]}</span></h1>
        <p className="lb-sub">One command deck for members, classes, coaches, revenue and every rep in between.</p>
        <ul className="lb-feats">
          <li><Icon n="bolt" s={15} /> Live check-in kiosk with streaks</li>
          <li><Icon n="calendar" s={15} /> Smart class scheduling & bookings</li>
          <li><Icon n="activity" s={15} /> Revenue + retention insights</li>
          <li><Icon n="sparkle" s={15} /> Coach IQ — automated recommendations</li>
        </ul>
        <div className="lb-stats">
          <div><b className="disp">14</b><span>active members</span></div>
          <div><b className="disp">20</b><span>classes / week</span></div>
          <div><b className="disp">4.8</b><span>coach rating</span></div>
        </div>
      </div>

      <div className="login-panel">
        <form className="login-card" onSubmit={e => { e.preventDefault(); enter() }}>
          <h2 className="disp lc-title">COACH SIGN-IN</h2>
          <p className="lc-sub">Demo build — any credentials work.</p>
          <Field l="Email"><Input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" /></Field>
          <Field l="Password"><Input type="password" value={pass} onChange={e => setPass(e.target.value)} autoComplete="current-password" /></Field>
          <Btn v="primary" s="lg" className="w100" icon="bolt" type="submit">Enter the floor</Btn>
          <div className="lc-div"><span>or</span></div>
          <Btn v="soft" s="lg" className="w100" type="button" onClick={enter}>Continue with demo account</Btn>
          <p className="lc-note">🔒 In production, wire this to your auth provider (JWT / OAuth).</p>
        </form>
      </div>
    </div>
  )
}
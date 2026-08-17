import { uid, addDaysISO, todayISO } from './helpers'
const d = n => addDaysISO(n)
const iso = (daysAgo, hh, mm) => { const t = new Date(Date.now() - daysAgo * 86400000); t.setHours(hh, mm, 0, 0); return t.toISOString() }

const email = n => n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, '.') + '@edf.fit'

export function makeSeed() {
  const price = { Basic: 29, Pro: 59, Elite: 99 }

  // ---- MEMBERS: name, plan, status, expiresInDays, joinedDaysAgo, visits, streak
  const M = [
    ['Maya Rodriguez', 'Elite', 'active', 42, 410, 186, 9],
    ['Jonas Weber', 'Pro', 'active', 6, 220, 98, 4],
    ['Priya Sharma', 'Pro', 'active', 118, 340, 142, 12],
    ['Tomás Costa', 'Basic', 'active', 3, 95, 34, 2],
    ['Elena Volkova', 'Elite', 'active', 200, 520, 233, 21],
    ['Sam Okafor', 'Pro', 'active', 15, 150, 61, 5],
    ['Hana Suzuki', 'Basic', 'active', 27, 60, 22, 1],
    ['Lucas Meyer', 'Pro', 'frozen', 55, 260, 87, 0],
    ['Amara Diallo', 'Elite', 'active', 9, 300, 154, 7],
    ['Nils Berg', 'Basic', 'active', -4, 200, 41, 0],
    ['Sofia Marino', 'Pro', 'active', 73, 120, 55, 3],
    ['Dae-Ho Kim', 'Elite', 'active', 141, 460, 201, 15],
    ['Freja Larsen', 'Basic', 'active', 2, 30, 12, 2],
    ['Omar Haddad', 'Pro', 'active', 35, 180, 76, 6],
  ]
  const members = M.map(([name, plan, status, exp, joined, visits, streak], i) => ({
    id: 'm' + (i + 1), name, plan, status, email: email(name), phone: '+1 555-01' + (10 + i),
    joined: d(-joined), expires: d(exp), visits, streak,
    lastIn: streak > 0 ? todayISO() : d(-9),
    history: Array.from({ length: 12 }, (_, k) => (name.charCodeAt((i + k) % name.length) + k * 5) % 7),
  }))

  // ---- TRAINERS
  const T = [
    ['Dre Coleman', ['Strength', 'CrossFit'], 4.9, 6], ['Lena Petrova', ['Yoga', 'Mobility'], 4.8, 4],
    ['Marco Silva', ['Boxing', 'HIIT'], 4.7, 3], ['Aisha Khan', ['Spin', 'HIIT'], 4.9, 5],
    ['Tom Novak', ['Strength', 'Powerlifting'], 4.6, 8], ['Sofia Reyes', ['Pilates', 'Yoga'], 4.8, 2],
  ]
  const trainers = T.map(([name, spec, rating, years], i) => ({
    id: 't' + (i + 1), name, spec, rating, years, clients: 18 + i * 7,
    email: email(name), phone: '+1 555-02' + i, since: d(-years * 365),
  }))

  // ---- CLASSES: name, day(0=Mon), time, dur, type, trainerIdx, capacity
  const C = [
    ['Sunrise Strength', 0, '06:30', 60, 'Strength', 0, 16], ['HIIT Express', 0, '12:15', 30, 'HIIT', 2, 20], ['Vinyasa Flow', 0, '18:00', 60, 'Yoga', 1, 22],
    ['Spin 45', 1, '07:00', 45, 'Spin', 3, 24], ['Boxing Fundamentals', 1, '17:30', 60, 'Boxing', 2, 14], ['Mobility Reset', 1, '19:00', 45, 'Mobility', 1, 18],
    ['Barbell Club', 2, '06:30', 75, 'Strength', 4, 12], ['Pilates Core', 2, '12:00', 45, 'Pilates', 5, 16], ['CrossFit WOD', 2, '18:30', 60, 'CrossFit', 0, 18],
    ['Power Spin', 3, '07:00', 45, 'Spin', 3, 24], ['HIIT Express', 3, '12:15', 30, 'HIIT', 3, 20], ['Candlelight Yoga', 3, '19:30', 60, 'Yoga', 5, 22],
    ['Full-Body Strength', 4, '06:30', 60, 'Strength', 0, 16], ['Fight Club Rounds', 4, '17:30', 60, 'Boxing', 2, 14], ['Deep Stretch', 4, '18:45', 45, 'Mobility', 1, 20],
    ['Team WOD', 5, '09:00', 60, 'CrossFit', 4, 20], ['Saturday Spin', 5, '10:30', 45, 'Spin', 3, 24], ['Restorative Yoga', 5, '16:00', 60, 'Yoga', 5, 22],
    ['Open Gym Coaching', 6, '10:00', 90, 'Strength', 4, 25], ['Pilates Sunday', 6, '11:30', 45, 'Pilates', 5, 16],
  ]
  const classes = C.map(([name, day, time, dur, type, ti, cap], i) => ({
    id: 'c' + (i + 1), name, day, time, dur, type, trainerId: trainers[ti].id, capacity: cap,
    roster: members.slice((i * 3) % 7, ((i * 3) % 7) + Math.min(cap - 1, 4 + (i * 5) % 9)).map(m => m.id),
  }))

  // ---- INVOICES
  const inv = (n, mi, plan, months, daysAgo, status) => ({
    id: 'INV-' + (2400 + n), memberId: members[mi].id, member: members[mi].name, plan,
    amount: price[plan] * months, date: d(-daysAgo), status, note: months > 1 ? months + ' mo plan' : 'Monthly',
  })
  const invoices = [
    inv(1, 0, 'Elite', 1, 2, 'paid'), inv(2, 1, 'Pro', 1, 3, 'paid'), inv(3, 4, 'Elite', 3, 5, 'paid'),
    inv(4, 2, 'Pro', 1, 9, 'paid'), inv(5, 5, 'Pro', 1, 1, 'pending'), inv(6, 13, 'Pro', 1, 4, 'pending'),
    inv(7, 11, 'Elite', 1, 38, 'overdue'), inv(8, 9, 'Basic', 1, 45, 'overdue'), inv(9, 8, 'Elite', 1, 12, 'paid'),
    inv(10, 10, 'Pro', 1, 16, 'paid'), inv(11, 6, 'Basic', 1, 20, 'paid'), inv(12, 12, 'Basic', 1, 1, 'pending'),
  ]

  // ---- EQUIPMENT: name, zone, status, lastServiceOffset, nextDueOffset
  const E = [
    ['Treadmill T-01', 'Cardio Deck', 'ok', -18, 42], ['Treadmill T-03', 'Cardio Deck', 'maintenance', -2, 1],
    ['Squat Rack A', 'Free Weights', 'ok', -30, 60], ['Leg Press', 'Machines', 'ok', -25, 35],
    ['Cable Tower B', 'Machines', 'out', -9, -3], ['Rowing Erg 02', 'Cardio Deck', 'ok', -12, 48],
    ['Dumbbells 2–32 kg', 'Free Weights', 'ok', -60, 30], ['Spin Bike Fleet', 'Studio 2', 'ok', -15, 15],
    ['Bench Press 3', 'Free Weights', 'maintenance', -5, 2], ['Assault Bike', 'CrossFit Zone', 'ok', -20, 40],
    ['Smith Machine', 'Machines', 'ok', -40, 50], ['Yoga Props Wall', 'Studio 1', 'ok', -10, 80],
  ]
  const equipment = E.map(([name, zone, status, ls, nd], i) => ({
    id: 'e' + (i + 1), name, zone, status, lastService: d(ls), nextDue: d(nd),
    notes: status === 'maintenance' ? [{ at: d(-2), text: 'Belt tension off — parts ordered.' }] : [],
  }))

  // ---- CHECK-IN LOG (14 days of history + live today)
  const log = []
  for (let day = 13; day >= 1; day--) {
    const n = 5 + (day * 3) % 8
    for (let k = 0; k < n; k++) {
      const m = members[(day * 5 + k * 3) % members.length]
      if (m.status !== 'active') continue
      const hh = 6 + ((k * 4 + day) % 15)
      log.push({ id: uid(), memberId: m.id, day: d(-day), at: iso(day, hh, (k * 13) % 60), out: iso(day, hh + 1, (k * 7) % 60) })
    }
  }
  ;[['m1', 7, null], ['m5', 8, null], ['m2', 9, 10], ['m6', 10, null], ['m12', 11, null], ['m4', 12, 13], ['m9', 16, null]]
    .forEach(([mid, h, oh], i) => log.push({ id: uid(), memberId: mid, day: todayISO(), at: iso(0, h, (i * 11) % 60), out: oh ? iso(0, oh, 15) : null }))

  const activity = [
    { id: uid(), text: '⚡ 32 check-ins yesterday', at: iso(1, 21, 0) },
    { id: uid(), text: '🎉 New member: Freja Larsen', at: iso(1, 10, 20) },
    { id: uid(), text: '💳 INV-2404 collected · $59', at: iso(1, 14, 5) },
    { id: uid(), text: '🛠️ Treadmill T-03 moved to maintenance', at: iso(2, 9, 40) },
    { id: uid(), text: '📅 CrossFit WOD fully booked', at: iso(2, 18, 10) },
  ]

  return {
    gym: { name: 'EDF GYM', tagline: 'Forge your strongest self', capacity: 120, open: '05:30', close: '23:30', currency: '$', accent: 'ember', plans: { ...price } },
    members, trainers, classes, invoices, equipment, log, activity,
    revenue: [8240, 9120, 8780, 10340, 11180, 10920, 12060, 12840, 12410, 13590, 14230, 15120],
  }
}
# 🏋️ EDF GYM — Iron OS

> A production-style gym management system built with **React 18** — zero UI libraries, hand-built SVG charts, and a fully offline-capable demo.

![React](https://img.shields.io/badge/React-18-61dafb?logo=react)
![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite)
![License](https://img.shields.io/badge/license-MIT-green)

<!-- 📸 Add a screenshot later: ![screenshot](./docs/screenshot.png) -->

## ✨ Features

| Module | Highlights |
|---|---|
| 📊 Dashboard | KPIs, 12-month revenue chart, plan mix donut, live activity feed |
| 👥 Members | Search/filter/sort, detail drawer, renewals, expiry alerts |
| ⚡ Check-in Kiosk | Fullscreen front-desk mode, streaks 🔥, confetti, guest passes |
| 📅 Schedule | Weekly grid, bookings with capacity guards, class builder |
| 🤝 Trainers | Coach cards, ratings, next-session lookup |
| 💳 Billing | MRR, invoices, mark-paid, one-click sales |
| 🔧 Equipment | Status tracking, service due dates, maintenance notes |
| 🧠 Coach IQ | Rule-based insight engine (renewals, peak hours, overdue invoices) |

**Surprises:** `⌘K` command palette · 4 accent themes · JSON export · localStorage persistence

## 🚀 Quick Start

```bash
git clone https://github.com/YOUR_USERNAME/edf-gym.git
cd edf-gym
npm install
npm run dev
```

Open http://localhost:5173 — **login accepts any credentials** (demo build).

## ⌨️ Shortcuts

| Key | Action |
|---|---|
| `⌘ / Ctrl + K` | Command palette |
| `Esc` | Close modal/drawer |

## 🗂️ Architecture

```
src/
├── store.jsx        # reducer + persistence (swap for REST/GraphQL in prod)
├── seed.js          # demo database
├── charts.jsx       # hand-built SVG charts
├── ui.jsx           # design system primitives
├── components/      # CommandPalette
└── pages/           # Dashboard · Members · CheckIn · Schedule · Trainers · Billing · Equipment · Settings
```

## 🛣️ Roadmap

- [ ] Real auth (JWT/OAuth)
- [ ] API backend (actions map 1:1 to endpoints)
- [ ] QR-code member check-in

## 📝 License

MIT © YOUR_NAME
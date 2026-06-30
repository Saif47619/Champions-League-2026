# Champions League 2026 — Full Stack Web App

## ✅ Requirements Checklist

| Feature | Status |
|---|---|
| Frontend JS + Form Validation | ✅ All forms validated |
| Browser Storage (localStorage) | ✅ Theme, session, fallback contact/leaderboard |
| Authentication (Signup/Login/Logout/Session) | ✅ JWT + localStorage session |
| Search & Filtering | ✅ Players, Tournaments, Admin tables |
| Theme Management (Light/Dark + Persistence) | ✅ Per-user, synced to backend |
| Backend + Database Connectivity | ✅ Express in-memory DB |
| CRUD Operations | ✅ Users, Players, Tournaments, Registrations, Contacts, Leaderboard |
| Full Stack Integration | ✅ All pages call the API |
| Home (Hero, Intro, Navbar, Footer, Animations) | ✅ |
| Players (Cards, Search, Filter) | ✅ |
| Tournament (Listing, Registration, Validation, Payment) | ✅ |
| Leaderboard (Dynamic, Ranking, Backend) | ✅ |
| Contact (Form, Validation, DB Storage, Google Maps) | ✅ |
| Signup / Signin | ✅ |
| Profile (User Data, Personalized Theme) | ✅ |
| Admin Panel (Full CRUD) | ✅ |

---

## 🚀 How to Run

### 1. Start the Backend

```bash
cd backend
npm install
node server.js
```

Backend runs at: **http://localhost:3000**

> Default admin account:
> - Email: `admin@cl2026.com`
> - Password: `Admin123!`

### 2. Open the Frontend

Open `website/index.html` in a browser.
Use Live Server (VS Code extension) or any local server:

```bash
cd website
npx serve .
# or just open index.html directly in your browser
```

---

## 📁 Project Structure

```
lab13final/
├── backend/
│   ├── server.js          ← Express API (all CRUD endpoints)
│   └── package.json
└── website/
    ├── index.html         ← Home (animations, countdown, chatbot)
    ├── players.html       ← Players (cards, search, filter)
    ├── tournaments.html   ← Tournaments (listing, registration, payment)
    ├── schedule.html      ← Schedule + local registration
    ├── leaderboard.html   ← Leaderboard (backend + localStorage fallback)
    ├── contact.html       ← Contact form (backend save + Google Maps)
    ├── login.html         ← Login (JWT auth)
    ├── signup.html        ← Signup (validation + JWT)
    ├── profile.html       ← User profile (theme, registrations, edit)
    ├── admin.html         ← Admin panel (full CRUD dashboard)
    ├── login.js           ← Login logic
    ├── signup.js          ← Signup logic
    ├── theme.js           ← Dark/light mode toggle
    └── theme.css          ← Theme CSS variables
```

---

## 🗄️ Database Schema (in-memory)

### Users
`id, name, email, password (bcrypt), role, age, country, favoriteGame, theme, createdAt`

### Players
`id, name, game, team, country, position, rank, score, avatar`

### Tournaments
`id, title, game, location, date, status, prize, slots, registered`

### Registrations
`id, userId, tournamentId, tournamentTitle, playerName, teamName, paymentMethod, txId, paymentStatus, status, registeredAt`

### Contacts
`id, name, email, subject, message, read, createdAt`

### Leaderboard
`id, name, score, game, rank`

### Payments
`id, userId, tournamentId, amount, method, txId, status, createdAt`

---

## 🔐 API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/auth/signup | — | Register |
| POST | /api/auth/login | — | Login |
| GET | /api/auth/me | User | Get profile |
| PUT | /api/auth/me | User | Update profile |
| GET | /api/users | Admin | List users |
| PUT | /api/users/:id | Admin | Edit user |
| DELETE | /api/users/:id | Admin | Delete user |
| GET | /players | — | List players |
| POST | /players | Admin | Add player |
| PUT | /players/:id | Admin | Edit player |
| DELETE | /players/:id | Admin | Delete player |
| GET | /tournaments | — | List tournaments |
| POST | /tournaments | Admin | Add tournament |
| PUT | /tournaments/:id | Admin | Edit tournament |
| DELETE | /tournaments/:id | Admin | Delete tournament |
| GET | /api/registrations | User/Admin | List registrations |
| POST | /api/registrations | User | Register for tournament |
| DELETE | /api/registrations/:id | User/Admin | Delete registration |
| GET | /api/contact | Admin | List messages |
| POST | /api/contact | — | Submit contact form |
| PUT | /api/contact/:id | Admin | Mark read |
| DELETE | /api/contact/:id | Admin | Delete message |
| GET | /leaderboard | — | Get leaderboard |
| POST | /leaderboard | User | Submit score |
| DELETE | /leaderboard/:id | Admin | Delete entry |
| GET | /api/payments | Admin | List payments |
| GET | /api/admin/stats | Admin | Dashboard stats |

---

## 💳 Payment Methods Supported
Traditional: JazzCash, EasyPaisa, Stripe, PayPal  
Crypto: USDT, Bitcoin, Ethereum

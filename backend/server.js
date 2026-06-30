/**
 * Champions League 2026 — Backend with sql.js (pure JS SQLite, no compilation)
 * JWT Auth | Users | Players | Tournaments | Contact | Leaderboard
 */

const express = require('express');
const cors    = require('cors');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { v4: uuid } = require('uuid');
const initSqlJs = require('sql.js');
const fs   = require('fs');
const path = require('path');

const app  = express();
const PORT = 3000;
const JWT_SECRET = 'cl2026_secret_key_2025';
const DB_PATH = path.join(__dirname, 'cl2026.db');

app.use(cors({ origin: '*' }));
app.use(express.json());

// Serve the website folder at http://localhost:3000/
app.use(express.static(path.join(__dirname, '..', 'website')));

/* ════════════════════════════════════
   DATABASE SETUP
════════════════════════════════════ */
let db; // sql.js database instance

function saveDb() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

async function initDb() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
    console.log('💾 Loaded existing database from', DB_PATH);
  } else {
    db = new SQL.Database();
    console.log('💾 Created new database at', DB_PATH);
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      email       TEXT UNIQUE NOT NULL,
      password    TEXT NOT NULL,
      age         TEXT DEFAULT '',
      country     TEXT DEFAULT '',
      favoriteGame TEXT DEFAULT '',
      role        TEXT DEFAULT 'user',
      theme       TEXT DEFAULT 'light',
      createdAt   TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS players (
      id       TEXT PRIMARY KEY,
      name     TEXT NOT NULL,
      game     TEXT NOT NULL,
      team     TEXT DEFAULT '',
      country  TEXT DEFAULT '',
      position TEXT DEFAULT '',
      rank     INTEGER DEFAULT 0,
      score    INTEGER DEFAULT 0,
      avatar   TEXT DEFAULT '🎮'
    );

    CREATE TABLE IF NOT EXISTS tournaments (
      id         TEXT PRIMARY KEY,
      title      TEXT NOT NULL,
      game       TEXT NOT NULL,
      location   TEXT DEFAULT '',
      date       TEXT DEFAULT '',
      status     TEXT DEFAULT 'upcoming',
      prize      TEXT DEFAULT '',
      slots      INTEGER DEFAULT 16,
      registered INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS registrations (
      id               TEXT PRIMARY KEY,
      userId           TEXT NOT NULL,
      tournamentId     TEXT NOT NULL,
      tournamentTitle  TEXT DEFAULT '',
      teamName         TEXT DEFAULT '',
      playerName       TEXT DEFAULT '',
      paymentMethod    TEXT DEFAULT '',
      txId             TEXT DEFAULT '',
      paymentStatus    TEXT DEFAULT 'pending',
      status           TEXT DEFAULT 'registered',
      registeredAt     TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contacts (
      id        TEXT PRIMARY KEY,
      name      TEXT NOT NULL,
      email     TEXT NOT NULL,
      subject   TEXT NOT NULL,
      message   TEXT NOT NULL,
      read      INTEGER DEFAULT 0,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS leaderboard (
      id    TEXT PRIMARY KEY,
      name  TEXT NOT NULL,
      score INTEGER DEFAULT 0,
      game  TEXT DEFAULT 'General',
      rank  INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS payments (
      id           TEXT PRIMARY KEY,
      userId       TEXT NOT NULL,
      tournamentId TEXT NOT NULL,
      amount       TEXT DEFAULT '',
      method       TEXT DEFAULT '',
      txId         TEXT DEFAULT '',
      status       TEXT DEFAULT 'pending',
      createdAt    TEXT NOT NULL
    );
  `);

  seedIfEmpty();
  saveDb();
}

/* Helper: run a SELECT and return array of row objects */
function query(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

/* Helper: run INSERT/UPDATE/DELETE */
function run(sql, params = []) {
  db.run(sql, params);
  saveDb();
}

/* Helper: get single row */
function getOne(sql, params = []) {
  const rows = query(sql, params);
  return rows[0] || null;
}

function seedIfEmpty() {
  // Admin user
  if (!getOne('SELECT id FROM users WHERE email = ?', ['admin@cl2026.com'])) {
    const hashed = bcrypt.hashSync('Admin123!', 10);
    db.run(`INSERT INTO users (id,name,email,password,role,age,country,favoriteGame,theme,createdAt) VALUES (?,?,?,?,?,?,?,?,?,?)`,
      ['admin1','Admin','admin@cl2026.com', hashed,'admin','','','','light', new Date().toISOString()]);
    console.log('✅ Admin user seeded');
  }

  // Players
  if (!getOne('SELECT id FROM players LIMIT 1')) {
    const players = [
      ['p1','Faker',   'League of Legends','T1',         'South Korea','Mid',    1,980,'⚡'],
      ['p2','s1mple',  'CS2',              'NAVI',        'Ukraine',    'AWPer',  2,970,'🎯'],
      ['p3','Scout',   'PUBG',             'Team XSpark', 'India',      'Fragger',3,960,'🏹'],
      ['p4','TenZ',    'Valorant',         'Sentinels',   'Canada',     'Duelist',4,950,'🔥'],
      ['p5','Shroud',  'Valorant',         'Cloud9',      'Canada',     'Rifler', 5,940,'🎮'],
      ['p6','ZywOo',   'CS2',              'Vitality',    'France',     'AWPer',  6,930,'💎'],
    ];
    players.forEach(p => db.run(`INSERT INTO players (id,name,game,team,country,position,rank,score,avatar) VALUES (?,?,?,?,?,?,?,?,?)`, p));
    console.log('✅ Players seeded');
  }

  // Tournaments
  if (!getOne('SELECT id FROM tournaments LIMIT 1')) {
    const tournaments = [
      ['t1','PUBG Global Championship','PUBG',    'Dubai', '2026-03-15','upcoming','$500,000',  32,0],
      ['t2','Valorant Masters',        'Valorant','Tokyo', '2026-04-20','upcoming','$400,000',  16,0],
      ['t3','CS2 Major Berlin',        'CS2',     'Berlin','2026-05-10','upcoming','$1,000,000',24,0],
    ];
    tournaments.forEach(t => db.run(`INSERT INTO tournaments (id,title,game,location,date,status,prize,slots,registered) VALUES (?,?,?,?,?,?,?,?,?)`, t));
    console.log('✅ Tournaments seeded');
  }

  // Leaderboard
  if (!getOne('SELECT id FROM leaderboard LIMIT 1')) {
    const entries = [
      ['l1','Faker', 980,'League of Legends',1],
      ['l2','s1mple',970,'CS2',              2],
      ['l3','Scout', 960,'PUBG',             3],
      ['l4','TenZ',  950,'Valorant',         4],
      ['l5','Shroud',940,'Valorant',         5],
    ];
    entries.forEach(e => db.run(`INSERT INTO leaderboard (id,name,score,game,rank) VALUES (?,?,?,?,?)`, e));
    console.log('✅ Leaderboard seeded');
  }

  saveDb();
}

/* ════════════════════════════════════
   MIDDLEWARE
════════════════════════════════════ */
function auth(req, res, next) {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return res.status(401).json({ error: 'No token' });
  try { req.user = jwt.verify(h.split(' ')[1], JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Invalid token' }); }
}
function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  next();
}

/* ════════════════════════════════════
   AUTH
════════════════════════════════════ */
app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password, age, country, favoriteGame } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password required' });
  if (getOne('SELECT id FROM users WHERE email = ?', [email]))
    return res.status(409).json({ error: 'Email already registered' });

  const hashed = await bcrypt.hash(password, 10);
  const user = { id: uuid(), name, email, password: hashed, age: age||'', country: country||'',
    favoriteGame: favoriteGame||'', role: 'user', theme: 'light', createdAt: new Date().toISOString() };

  run(`INSERT INTO users (id,name,email,password,age,country,favoriteGame,role,theme,createdAt) VALUES (?,?,?,?,?,?,?,?,?,?)`,
    [user.id,user.name,user.email,user.password,user.age,user.country,user.favoriteGame,user.role,user.theme,user.createdAt]);

  const { password: _, ...safe } = user;
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: safe });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = getOne('SELECT * FROM users WHERE email = ?', [email]);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const { password: _, ...safe } = user;
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: safe });
});

app.get('/api/auth/me', auth, (req, res) => {
  const user = getOne('SELECT * FROM users WHERE id = ?', [req.user.id]);
  if (!user) return res.status(404).json({ error: 'Not found' });
  const { password: _, ...safe } = user;
  res.json(safe);
});

app.put('/api/auth/me', auth, async (req, res) => {
  const user = getOne('SELECT * FROM users WHERE id = ?', [req.user.id]);
  if (!user) return res.status(404).json({ error: 'Not found' });
  const name         = req.body.name         ?? user.name;
  const age          = req.body.age          ?? user.age;
  const country      = req.body.country      ?? user.country;
  const favoriteGame = req.body.favoriteGame ?? user.favoriteGame;
  const theme        = req.body.theme        ?? user.theme;
  const password     = req.body.password ? await bcrypt.hash(req.body.password, 10) : user.password;
  run(`UPDATE users SET name=?,age=?,country=?,favoriteGame=?,theme=?,password=? WHERE id=?`,
    [name,age,country,favoriteGame,theme,password,user.id]);
  const updated = getOne('SELECT * FROM users WHERE id = ?', [user.id]);
  const { password: _, ...safe } = updated;
  res.json(safe);
});

/* ════════════════════════════════════
   USERS (admin CRUD)
════════════════════════════════════ */
app.get('/api/users', auth, adminOnly, (req, res) => {
  res.json(query('SELECT * FROM users').map(({ password: _, ...u }) => u));
});
app.get('/api/users/:id', auth, adminOnly, (req, res) => {
  const u = getOne('SELECT * FROM users WHERE id = ?', [req.params.id]);
  if (!u) return res.status(404).json({ error: 'Not found' });
  const { password: _, ...safe } = u; res.json(safe);
});
app.put('/api/users/:id', auth, adminOnly, async (req, res) => {
  const u = getOne('SELECT * FROM users WHERE id = ?', [req.params.id]);
  if (!u) return res.status(404).json({ error: 'Not found' });
  const name=req.body.name??u.name, email=req.body.email??u.email, role=req.body.role??u.role;
  const country=req.body.country??u.country, age=req.body.age??u.age, favoriteGame=req.body.favoriteGame??u.favoriteGame;
  const password=req.body.password ? await bcrypt.hash(req.body.password,10) : u.password;
  run(`UPDATE users SET name=?,email=?,role=?,country=?,age=?,favoriteGame=?,password=? WHERE id=?`,
    [name,email,role,country,age,favoriteGame,password,u.id]);
  const updated = getOne('SELECT * FROM users WHERE id = ?', [u.id]);
  const { password: _, ...safe } = updated; res.json(safe);
});
app.delete('/api/users/:id', auth, adminOnly, (req, res) => {
  const u = getOne('SELECT * FROM users WHERE id = ?', [req.params.id]);
  if (!u) return res.status(404).json({ error: 'Not found' });
  if (u.role === 'admin') return res.status(400).json({ error: 'Cannot delete admin' });
  run('DELETE FROM users WHERE id = ?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

/* ════════════════════════════════════
   PLAYERS (CRUD)
════════════════════════════════════ */
app.get('/players', (req, res) => {
  const { game, search } = req.query;
  let sql = 'SELECT * FROM players WHERE 1=1';
  const params = [];
  if (game)   { sql += ' AND LOWER(game) = LOWER(?)'; params.push(game); }
  if (search) { sql += ' AND (LOWER(name) LIKE LOWER(?) OR LOWER(team) LIKE LOWER(?))'; params.push(`%${search}%`,`%${search}%`); }
  res.json(query(sql, params));
});
app.get('/players/:id', (req, res) => {
  const p = getOne('SELECT * FROM players WHERE id = ?', [req.params.id]);
  if (!p) return res.status(404).json({ error: 'Not found' });
  res.json(p);
});
app.post('/players', auth, adminOnly, (req, res) => {
  const count = getOne('SELECT COUNT(*) as c FROM players').c;
  const p = { id: uuid(), rank: count+1, score: 0, avatar: '🎮', ...req.body };
  run(`INSERT INTO players (id,name,game,team,country,position,rank,score,avatar) VALUES (?,?,?,?,?,?,?,?,?)`,
    [p.id,p.name,p.game,p.team||'',p.country||'',p.position||'',p.rank,p.score,p.avatar]);
  res.status(201).json(p);
});
app.put('/players/:id', auth, adminOnly, (req, res) => {
  const p = getOne('SELECT * FROM players WHERE id = ?', [req.params.id]);
  if (!p) return res.status(404).json({ error: 'Not found' });
  const u = { ...p, ...req.body };
  run(`UPDATE players SET name=?,game=?,team=?,country=?,position=?,rank=?,score=?,avatar=? WHERE id=?`,
    [u.name,u.game,u.team,u.country,u.position,u.rank,u.score,u.avatar,p.id]);
  res.json(getOne('SELECT * FROM players WHERE id = ?', [p.id]));
});
app.delete('/players/:id', auth, adminOnly, (req, res) => {
  if (!getOne('SELECT id FROM players WHERE id = ?', [req.params.id])) return res.status(404).json({ error: 'Not found' });
  run('DELETE FROM players WHERE id = ?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

/* ════════════════════════════════════
   TOURNAMENTS (CRUD)
════════════════════════════════════ */
app.get('/tournaments', (req, res) => res.json(query('SELECT * FROM tournaments')));
app.get('/tournaments/:id', (req, res) => {
  const t = getOne('SELECT * FROM tournaments WHERE id = ?', [req.params.id]);
  if (!t) return res.status(404).json({ error: 'Not found' });
  res.json(t);
});
app.post('/tournaments', auth, adminOnly, (req, res) => {
  const t = { id: uuid(), registered: 0, status: 'upcoming', ...req.body };
  run(`INSERT INTO tournaments (id,title,game,location,date,status,prize,slots,registered) VALUES (?,?,?,?,?,?,?,?,?)`,
    [t.id,t.title,t.game,t.location||'',t.date||'',t.status,t.prize||'',t.slots||16,0]);
  res.status(201).json(t);
});
app.put('/tournaments/:id', auth, adminOnly, (req, res) => {
  const t = getOne('SELECT * FROM tournaments WHERE id = ?', [req.params.id]);
  if (!t) return res.status(404).json({ error: 'Not found' });
  const u = { ...t, ...req.body };
  run(`UPDATE tournaments SET title=?,game=?,location=?,date=?,status=?,prize=?,slots=?,registered=? WHERE id=?`,
    [u.title,u.game,u.location,u.date,u.status,u.prize,u.slots,u.registered,t.id]);
  res.json(getOne('SELECT * FROM tournaments WHERE id = ?', [t.id]));
});
app.delete('/tournaments/:id', auth, adminOnly, (req, res) => {
  if (!getOne('SELECT id FROM tournaments WHERE id = ?', [req.params.id])) return res.status(404).json({ error: 'Not found' });
  run('DELETE FROM tournaments WHERE id = ?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

/* ════════════════════════════════════
   REGISTRATIONS
════════════════════════════════════ */
app.get('/api/registrations', auth, (req, res) => {
  if (req.user.role === 'admin') return res.json(query('SELECT * FROM registrations'));
  res.json(query('SELECT * FROM registrations WHERE userId = ?', [req.user.id]));
});
app.post('/api/registrations', auth, (req, res) => {
  const { tournamentId, teamName, playerName, paymentMethod, txId } = req.body;
  const t = getOne('SELECT * FROM tournaments WHERE id = ?', [tournamentId]);
  if (!t) return res.status(404).json({ error: 'Tournament not found' });
  const r = { id: uuid(), userId: req.user.id, tournamentId, tournamentTitle: t.title,
    teamName: teamName||'', playerName: playerName||'', paymentMethod: paymentMethod||'', txId: txId||'',
    paymentStatus: txId ? 'paid' : 'pending', status: 'registered', registeredAt: new Date().toISOString() };
  run(`INSERT INTO registrations (id,userId,tournamentId,tournamentTitle,teamName,playerName,paymentMethod,txId,paymentStatus,status,registeredAt) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    [r.id,r.userId,r.tournamentId,r.tournamentTitle,r.teamName,r.playerName,r.paymentMethod,r.txId,r.paymentStatus,r.status,r.registeredAt]);
  run('UPDATE tournaments SET registered = registered + 1 WHERE id = ?', [tournamentId]);
  if (txId) run(`INSERT INTO payments (id,userId,tournamentId,amount,method,txId,status,createdAt) VALUES (?,?,?,?,?,?,?,?)`,
    [uuid(),req.user.id,tournamentId,t.prize||'N/A',paymentMethod,txId,'confirmed',new Date().toISOString()]);
  res.status(201).json(r);
});
app.put('/api/registrations/:id', auth, (req, res) => {
  const r = getOne('SELECT * FROM registrations WHERE id = ?', [req.params.id]);
  if (!r) return res.status(404).json({ error: 'Not found' });
  if (req.user.role !== 'admin' && r.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  const u = { ...r, ...req.body };
  run(`UPDATE registrations SET teamName=?,playerName=?,paymentMethod=?,txId=?,paymentStatus=?,status=? WHERE id=?`,
    [u.teamName,u.playerName,u.paymentMethod,u.txId,u.paymentStatus,u.status,r.id]);
  res.json(getOne('SELECT * FROM registrations WHERE id = ?', [r.id]));
});
app.delete('/api/registrations/:id', auth, (req, res) => {
  const r = getOne('SELECT * FROM registrations WHERE id = ?', [req.params.id]);
  if (!r) return res.status(404).json({ error: 'Not found' });
  if (req.user.role !== 'admin' && r.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  run('DELETE FROM registrations WHERE id = ?', [r.id]);
  res.json({ message: 'Deleted' });
});

/* ════════════════════════════════════
   CONTACT
════════════════════════════════════ */
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name||!email||!subject||!message) return res.status(400).json({ error: 'All fields required' });
  const c = { id: uuid(), name, email, subject, message, read: 0, createdAt: new Date().toISOString() };
  run(`INSERT INTO contacts (id,name,email,subject,message,read,createdAt) VALUES (?,?,?,?,?,?,?)`,
    [c.id,c.name,c.email,c.subject,c.message,c.read,c.createdAt]);
  res.status(201).json({ message: 'Message received', id: c.id });
});
app.get('/api/contact', auth, adminOnly, (req, res) => {
  res.json(query('SELECT * FROM contacts ORDER BY createdAt DESC'));
});
app.put('/api/contact/:id', auth, adminOnly, (req, res) => {
  const c = getOne('SELECT * FROM contacts WHERE id = ?', [req.params.id]);
  if (!c) return res.status(404).json({ error: 'Not found' });
  const u = { ...c, ...req.body };
  run(`UPDATE contacts SET name=?,email=?,subject=?,message=?,read=? WHERE id=?`,
    [u.name,u.email,u.subject,u.message,u.read?1:0,c.id]);
  res.json(getOne('SELECT * FROM contacts WHERE id = ?', [c.id]));
});
app.delete('/api/contact/:id', auth, adminOnly, (req, res) => {
  if (!getOne('SELECT id FROM contacts WHERE id = ?', [req.params.id])) return res.status(404).json({ error: 'Not found' });
  run('DELETE FROM contacts WHERE id = ?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

/* ════════════════════════════════════
   LEADERBOARD
════════════════════════════════════ */
app.get('/leaderboard', (req, res) => {
  const sorted = query('SELECT * FROM leaderboard ORDER BY score DESC').map((e,i) => ({ ...e, rank: i+1 }));
  res.json(sorted);
});
app.post('/leaderboard', auth, (req, res) => {
  const { name, score, game } = req.body;
  const existing = getOne('SELECT * FROM leaderboard WHERE LOWER(name) = LOWER(?) AND game = ?', [name, game]);
  if (existing) {
    if (Number(score) > existing.score) run('UPDATE leaderboard SET score = ? WHERE id = ?', [Number(score), existing.id]);
    return res.json(getOne('SELECT * FROM leaderboard WHERE id = ?', [existing.id]));
  }
  const entry = { id: uuid(), name, score: Number(score), game: game||'General', rank: 0 };
  run(`INSERT INTO leaderboard (id,name,score,game,rank) VALUES (?,?,?,?,?)`,
    [entry.id,entry.name,entry.score,entry.game,entry.rank]);
  res.status(201).json(entry);
});
app.put('/leaderboard/:id', auth, adminOnly, (req, res) => {
  const e = getOne('SELECT * FROM leaderboard WHERE id = ?', [req.params.id]);
  if (!e) return res.status(404).json({ error: 'Not found' });
  const u = { ...e, ...req.body };
  run(`UPDATE leaderboard SET name=?,score=?,game=?,rank=? WHERE id=?`, [u.name,u.score,u.game,u.rank,e.id]);
  res.json(getOne('SELECT * FROM leaderboard WHERE id = ?', [e.id]));
});
app.delete('/leaderboard/:id', auth, adminOnly, (req, res) => {
  if (!getOne('SELECT id FROM leaderboard WHERE id = ?', [req.params.id])) return res.status(404).json({ error: 'Not found' });
  run('DELETE FROM leaderboard WHERE id = ?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

/* ════════════════════════════════════
   PAYMENTS / TEAMS / ADMIN STATS
════════════════════════════════════ */
app.get('/api/payments', auth, adminOnly, (req, res) => res.json(query('SELECT * FROM payments')));

const teams = [
  { id:1, name:'T1',          game:'League of Legends' },
  { id:2, name:'NAVI',        game:'CS2' },
  { id:3, name:'Team XSpark', game:'PUBG' },
  { id:4, name:'Sentinels',   game:'Valorant' },
];
app.get('/teams', (req, res) => res.json(teams));

app.get('/api/admin/stats', auth, adminOnly, (req, res) => {
  res.json({
    users:         getOne("SELECT COUNT(*) as c FROM users WHERE role='user'").c,
    tournaments:   getOne('SELECT COUNT(*) as c FROM tournaments').c,
    registrations: getOne('SELECT COUNT(*) as c FROM registrations').c,
    contacts:      getOne('SELECT COUNT(*) as c FROM contacts').c,
    players:       getOne('SELECT COUNT(*) as c FROM players').c,
    leaderboard:   getOne('SELECT COUNT(*) as c FROM leaderboard').c,
    payments:      getOne('SELECT COUNT(*) as c FROM payments').c,
    unread:        getOne('SELECT COUNT(*) as c FROM contacts WHERE read=0').c,
  });
});

/* ════════════════════════════════════
   START
════════════════════════════════════ */
initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🏆  CL2026 Backend  →  http://localhost:${PORT}`);
    console.log(`💾  Database file: ${DB_PATH}`);
    console.log(`👤  Admin login: admin@cl2026.com / Admin123!\n`);
  });
});

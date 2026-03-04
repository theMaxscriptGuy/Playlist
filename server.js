const path = require('path');
const crypto = require('crypto');
const express = require('express');
const Database = require('better-sqlite3');

const app = express();

// --- Config ---
const PORT = process.env.PORT || 3000;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data.sqlite');
// If ADMIN_TOKEN is set, /admin requires header: x-admin-token or query ?token=
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';

// --- DB ---
const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS songs (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
`);

const insertSong = db.prepare('INSERT INTO songs (id, name, created_at) VALUES (?, ?, ?)');
const listSongs = db.prepare('SELECT id, name, created_at FROM songs ORDER BY created_at DESC');

// --- Middleware ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

function requireAdmin(req, res, next) {
  if (!ADMIN_TOKEN) {
    // No token configured → allow (but the admin page will show a warning)
    return next();
  }
  const token = req.get('x-admin-token') || req.query.token || '';
  if (token !== ADMIN_TOKEN) return res.status(401).send('Unauthorized');
  next();
}

// --- Routes ---
app.post('/api/songs', (req, res) => {
  const name = String(req.body?.name || '').trim();
  if (!name) return res.status(400).json({ ok: false, error: 'Song name is required.' });
  if (name.length > 200) return res.status(400).json({ ok: false, error: 'Song name too long (max 200 chars).' });

  const id = crypto.randomUUID();
  const createdAt = Date.now();
  insertSong.run(id, name, createdAt);

  res.json({ ok: true, id });
});

app.get('/admin', requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/api/admin/songs', requireAdmin, (req, res) => {
  const rows = listSongs.all();
  res.json({ ok: true, songs: rows });
});

app.get('/health', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Playlist running on http://localhost:${PORT}`);
  if (ADMIN_TOKEN) {
    console.log('Admin page protected: /admin (requires x-admin-token header or ?token=)');
  } else {
    console.log('WARNING: ADMIN_TOKEN not set — /admin is publicly accessible.');
  }
});

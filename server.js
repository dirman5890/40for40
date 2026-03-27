const express = require('express');
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'data.db');

let db;

// Basic auth middleware (optional, enabled via PASSWORD env var)
if (process.env.PASSWORD) {
  app.use((req, res, next) => {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Basic ')) {
      res.set('WWW-Authenticate', 'Basic realm="40 for 40"');
      return res.status(401).send('Authentication required');
    }
    const decoded = Buffer.from(auth.slice(6), 'base64').toString();
    const [, password] = decoded.split(':');
    if (password !== process.env.PASSWORD) {
      res.set('WWW-Authenticate', 'Basic realm="40 for 40"');
      return res.status(401).send('Invalid credentials');
    }
    next();
  });
}

app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function saveDb() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

// GET /api/data
app.get('/api/data', (req, res) => {
  const stateRow = db.exec("SELECT value FROM kv WHERE key = 'state'");
  const logRow = db.exec("SELECT value FROM kv WHERE key = 'sessionLog'");
  res.json({
    state: stateRow.length ? JSON.parse(stateRow[0].values[0][0]) : null,
    sessionLog: logRow.length ? JSON.parse(logRow[0].values[0][0]) : null
  });
});

// POST /api/data
app.post('/api/data', (req, res) => {
  const { state, sessionLog } = req.body;
  if (state !== undefined) {
    db.run("INSERT OR REPLACE INTO kv (key, value) VALUES ('state', ?)", [JSON.stringify(state)]);
  }
  if (sessionLog !== undefined) {
    db.run("INSERT OR REPLACE INTO kv (key, value) VALUES ('sessionLog', ?)", [JSON.stringify(sessionLog)]);
  }
  saveDb();
  res.json({ ok: true });
});

// Init
async function start() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const buf = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buf);
  } else {
    db = new SQL.Database();
  }
  db.run("CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT)");
  saveDb();

  app.listen(PORT, () => {
    console.log(`40 for 40 running on http://localhost:${PORT}`);
  });
}

start();

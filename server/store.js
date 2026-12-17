// =====================================================
// Stockage des données
// - DATABASE_URL présent : PostgreSQL (les données restent après un redémarrage)
// - DATABASE_URL absent  : fichiers JSON dans ./data (développement local)
// =====================================================
const fs   = require('fs');
const path = require('path');

const DATA_DIR    = path.join(__dirname, 'data');
const COLLECTIONS = ['users', 'groups', 'tournaments', 'dms', 'leaderboard'];

const state = Object.fromEntries(COLLECTIONS.map(c => [c, {}]));
const saved = Object.fromEntries(COLLECTIONS.map(c => [c, new Map()])); // dernière version écrite en base
const dirty = new Set();

let pool  = null;
let timer = null;
let queue = Promise.resolve();

const fileOf = (c) => path.join(DATA_DIR, `${c}.json`);

const init = async () => {
  fs.mkdirSync(path.join(DATA_DIR, 'uploads'), { recursive: true });

  if (!process.env.DATABASE_URL) {
    for (const c of COLLECTIONS) {
      try { Object.assign(state[c], JSON.parse(fs.readFileSync(fileOf(c), 'utf8'))); }
      catch { /* fichier absent : collection vide */ }
    }
    return 'fichiers JSON';
  }

  const { Pool } = require('pg');
  pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
  // Une base gratuite coupe les connexions inactives : ne pas arrêter le serveur pour ça
  pool.on('error', (e) => console.error('[db] connexion perdue :', e.message));
  await pool.query(`
    CREATE TABLE IF NOT EXISTS arenalink_data (
      collection TEXT  NOT NULL,
      key        TEXT  NOT NULL,
      data       JSONB NOT NULL,
      PRIMARY KEY (collection, key)
    )`);
  const { rows } = await pool.query('SELECT collection, key, data FROM arenalink_data');
  for (const { collection, key, data } of rows) {
    if (!state[collection]) continue;
    state[collection][key] = data;
    saved[collection].set(key, JSON.stringify(data));
  }
  return 'PostgreSQL';
};

// N'écrit que ce qui a changé depuis la dernière sauvegarde
const writeCollection = async (c) => {
  if (!pool) {
    fs.writeFileSync(fileOf(c), JSON.stringify(state[c], null, 2));
    return;
  }
  for (const [key, value] of Object.entries(state[c])) {
    const json = JSON.stringify(value);
    if (saved[c].get(key) === json) continue;
    await pool.query(
      `INSERT INTO arenalink_data (collection, key, data) VALUES ($1, $2, $3::jsonb)
       ON CONFLICT (collection, key) DO UPDATE SET data = EXCLUDED.data`,
      [c, key, json]);
    saved[c].set(key, json);
  }
  for (const key of [...saved[c].keys()]) {
    if (key in state[c]) continue;
    await pool.query('DELETE FROM arenalink_data WHERE collection = $1 AND key = $2', [c, key]);
    saved[c].delete(key);
  }
};

// Les écritures passent l'une après l'autre
const flush = () => {
  clearTimeout(timer);
  timer = null;
  queue = queue.then(async () => {
    const todo = [...dirty];
    dirty.clear();
    for (const c of todo) {
      try { await writeCollection(c); }
      catch (e) {
        console.error(`[db] échec de sauvegarde (${c}) :`, e.message);
        dirty.add(c);
        if (!timer) timer = setTimeout(flush, 5000); // nouvel essai
      }
    }
    return dirty.size === 0;
  });
  return queue;
};

const persist = (c) => {
  dirty.add(c);
  if (!timer) timer = setTimeout(flush, 200);
};

const close = async () => {
  await flush();
  clearTimeout(timer);
  if (pool) await pool.end();
};

module.exports = { state, init, persist, flush, close, DATA_DIR };

const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config();

const dbPath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, '..', '..', 'smartseason.db');

let db;

function getDb() {
  return db;
}

function saveDb() {
  const data = db.export();
  fs.writeFileSync(dbPath, Buffer.from(data));
}

async function initDb() {
  const SQL = await initSqlJs();

  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT    NOT NULL,
      email       TEXT    NOT NULL UNIQUE,
      password    TEXT    NOT NULL,
      role        TEXT    NOT NULL CHECK(role IN ('admin', 'agent')),
      created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS fields (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      name          TEXT    NOT NULL,
      crop_type     TEXT    NOT NULL,
      planting_date TEXT    NOT NULL,
      stage         TEXT    NOT NULL DEFAULT 'planted',
      assigned_to   INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_by    INTEGER NOT NULL REFERENCES users(id),
      created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
      updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS field_updates (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      field_id   INTEGER NOT NULL REFERENCES fields(id) ON DELETE CASCADE,
      agent_id   INTEGER NOT NULL REFERENCES users(id),
      stage      TEXT    NOT NULL,
      notes      TEXT,
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );
  `);

  saveDb();
  return db;
}

// Synchronous wrapper helpers matching better-sqlite3 API shape
// so controllers need minimal changes.
// sql.js exec() accepts: (sql, params) where params must be an array or a
// binding object like { $id: 1 }. We use positional params as an array.
function prepare(sql) {
  return {
    run(...params) {
      // sql.js exec() with params runs only the first statement
      db.run(sql, params.length ? params : undefined);
      saveDb();
      // Fetch last inserted rowid via a separate exec call
      const result = db.exec('SELECT last_insert_rowid()');
      const lastId =
        result.length && result[0].values.length
          ? result[0].values[0][0]
          : null;
      return { lastInsertRowid: lastId != null ? Number(lastId) : null };
    },
    get(...params) {
      const result = db.exec(sql, params.length ? params : undefined);
      if (!result.length || !result[0].values.length) return undefined;
      const cols = result[0].columns;
      const row = result[0].values[0];
      return Object.fromEntries(cols.map((c, i) => [c, row[i]]));
    },
    all(...params) {
      const result = db.exec(sql, params.length ? params : undefined);
      if (!result.length) return [];
      const cols = result[0].columns;
      return result[0].values.map((row) =>
        Object.fromEntries(cols.map((c, i) => [c, row[i]]))
      );
    },
  };
}

function exec(sql) {
  db.run(sql);
  saveDb();
}

module.exports = { initDb, getDb, prepare, exec, saveDb };

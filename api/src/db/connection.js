const Database = require("better-sqlite3");
const fs = require("fs");
const path = require("path");

// Resolve paths from this file's location, so the server works no matter
// which folder you start it from.
const DEFAULT_DB_PATH = path.join(__dirname, "../../../db/shortener.db");
const SCHEMA_PATH = path.join(__dirname, "../../../db/schema.sql");

let db = null; // one shared connection for the whole app

function getDb() {
  if (db) return db; // reuse the open connection instead of opening a new one per request

  const dbPath = process.env.DB_PATH
    ? path.resolve(__dirname, "../..", process.env.DB_PATH)
    : DEFAULT_DB_PATH;

  db = new Database(dbPath);
  db.pragma("journal_mode = WAL"); // lets the Python service read while Node writes
  db.pragma("busy_timeout = 5000"); // wait up to 5s instead of failing if the DB is busy

  const schema = fs.readFileSync(SCHEMA_PATH, "utf-8");
  db.exec(schema); // runs once at startup, not on every request
  return db;
}

module.exports = { getDb };

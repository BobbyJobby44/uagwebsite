const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Use /tmp on Vercel (ephemeral), local data dir otherwise
const DB_PATH = process.env.VERCEL 
  ? path.join('/tmp', 'app.db')
  : path.join(__dirname, '..', 'data', 'app.db');

let db = null;

function getDB() {
  if (!db) {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) console.error('DB open error:', err);
    });
  }
  return db;
}

function initDB() {
  const database = getDB();
  return new Promise((resolve, reject) => {
    database.serialize(() => {
      database.run(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          username TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          createdAt INTEGER
        )
      `);

      database.run(`
        CREATE TABLE IF NOT EXISTS companies (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          ownerId TEXT,
          createdAt INTEGER,
          FOREIGN KEY(ownerId) REFERENCES users(id)
        )
      `);

      database.run(`
        CREATE TABLE IF NOT EXISTS accounts (
          id TEXT PRIMARY KEY,
          companyId TEXT NOT NULL,
          name TEXT NOT NULL,
          balance REAL DEFAULT 0,
          createdAt INTEGER,
          FOREIGN KEY(companyId) REFERENCES companies(id)
        )
      `);

      database.run(`
        CREATE TABLE IF NOT EXISTS subaccounts (
          id TEXT PRIMARY KEY,
          accountId TEXT NOT NULL,
          name TEXT NOT NULL,
          balance REAL DEFAULT 0,
          createdAt INTEGER,
          FOREIGN KEY(accountId) REFERENCES accounts(id)
        )
      `);

      database.run(`
        CREATE TABLE IF NOT EXISTS transactions (
          id TEXT PRIMARY KEY,
          accountId TEXT NOT NULL,
          subaccountId TEXT,
          type TEXT NOT NULL,
          amount REAL NOT NULL,
          previousBalance REAL,
          newBalance REAL,
          timestamp INTEGER,
          FOREIGN KEY(accountId) REFERENCES accounts(id)
        )
      `);

      database.run(`
        CREATE TABLE IF NOT EXISTS plots (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          area REAL,
          value REAL,
          ownerId TEXT,
          createdAt INTEGER
        )
      `, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });
}

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDB().run(sql, params, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDB().get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDB().all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
}

module.exports = { initDB, run, get, all };

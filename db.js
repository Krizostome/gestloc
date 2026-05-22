const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname, 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'gestiloc.db');
const db = new sqlite3.Database(dbPath);

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS maisons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL,
    adresse TEXT,
    ville TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS appartements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    maison_id INTEGER NOT NULL,
    nom TEXT NOT NULL,
    type TEXT DEFAULT 'studio',
    surface REAL,
    loyer_mensuel REAL NOT NULL,
    statut TEXT DEFAULT 'libre' CHECK(statut IN ('libre','occupee','maint')),
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (maison_id) REFERENCES maisons(id) ON DELETE CASCADE
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS locataires (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    prenom TEXT NOT NULL,
    nom TEXT NOT NULL,
    telephone TEXT,
    email TEXT,
    cni TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS contrats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    appartement_id INTEGER NOT NULL,
    locataire_id INTEGER NOT NULL,
    date_debut TEXT NOT NULL,
    date_fin TEXT,
    caution REAL DEFAULT 0,
    statut TEXT DEFAULT 'actif' CHECK(statut IN ('actif','termine','resilie')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appartement_id) REFERENCES appartements(id) ON DELETE CASCADE,
    FOREIGN KEY (locataire_id) REFERENCES locataires(id) ON DELETE CASCADE
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS paiements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contrat_id INTEGER NOT NULL,
    mois INTEGER NOT NULL,
    annee INTEGER NOT NULL,
    montant REAL NOT NULL,
    date_paiement TEXT NOT NULL,
    note TEXT,
    statut TEXT DEFAULT 'paye' CHECK(statut IN ('paye','en_retard','annule')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (contrat_id) REFERENCES contrats(id) ON DELETE CASCADE
  )`);
});

module.exports = { db, run, all, get };

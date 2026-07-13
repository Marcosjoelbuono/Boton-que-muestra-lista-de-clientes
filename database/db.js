const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./database/cuentasclaras.db", (err) => {
    if (err) {
        console.error("Error al conectar DB:", err);
    } else {
        console.log("Conectado a SQLite");
    }
});

// 🔹 EVENTOS
db.run(`
CREATE TABLE IF NOT EXISTS eventos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL
);
`);

db.run(`
CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
);
`);

// 🔹 CLIENTES
db.run(`
CREATE TABLE IF NOT EXISTS clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT,
    deuda REAL,
    pago INTEGER,
    evento_id INTEGER
);
`);

module.exports = db;
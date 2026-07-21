require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

pool.connect()
    .then(() => console.log("Conectado a PostgreSQL"))
    .catch((err) => console.error("Error al conectar DB:", err));

// 🔹 Crear tablas si no existen
async function crearTablas() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS eventos (
            id SERIAL PRIMARY KEY,
            nombre TEXT NOT NULL
        );
    `);

    await pool.query(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id SERIAL PRIMARY KEY,
            nombre TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        );
    `);

    await pool.query(`
        CREATE TABLE IF NOT EXISTS clientes (
            id SERIAL PRIMARY KEY,
            nombre TEXT,
            deuda REAL,
            pago INTEGER,
            evento_id INTEGER
        );
    `);
}

crearTablas()
    .then(() => console.log("Tablas verificadas/creadas"))
    .catch((err) => console.error("Error al crear tablas:", err));

module.exports = pool;
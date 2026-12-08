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

    await pool.query(`
        ALTER TABLE eventos ADD COLUMN IF NOT EXISTS creador_id INTEGER;
    `);

    await pool.query(`
        ALTER TABLE clientes ADD COLUMN IF NOT EXISTS usuario_id INTEGER;
    `);

    await pool.query(`
        ALTER TABLE clientes ADD COLUMN IF NOT EXISTS comprobante TEXT;
    `);

    await pool.query(`
        CREATE TABLE IF NOT EXISTS amistades (
            id SERIAL PRIMARY KEY,
            usuario_id INTEGER NOT NULL,
            amigo_id INTEGER NOT NULL,
            estado TEXT NOT NULL DEFAULT 'pendiente'
        );
    `);

    await pool.query(`
        CREATE TABLE IF NOT EXISTS notificaciones (
            id SERIAL PRIMARY KEY,
            usuario_id INTEGER NOT NULL,
            mensaje TEXT NOT NULL,
            leida INTEGER DEFAULT 0,
            evento_id INTEGER,
            fecha TIMESTAMP DEFAULT NOW()
        );
    `);

    await pool.query(`
        ALTER TABLE clientes ADD COLUMN IF NOT EXISTS oculto INTEGER DEFAULT 0;
    `);

    await pool.query(`
        ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS verificado INTEGER DEFAULT 0;
    `);

    await pool.query(`
        ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS token_verificacion TEXT;
    `);

    await pool.query(`
        ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS token_reset TEXT;
    `);

    await pool.query(`
        ALTER TABLE eventos ADD COLUMN IF NOT EXISTS creado_en TIMESTAMP DEFAULT NOW();
    `);

    await pool.query(`
        ALTER TABLE eventos ADD COLUMN IF NOT EXISTS eliminado INTEGER DEFAULT 0;
    `);

  await pool.query("ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS username TEXT");
  await pool.query("UPDATE usuarios SET username = lower(regexp_replace(nombre, '[^a-zA-Z0-9_]', '', 'g')) || id::text WHERE username IS NULL OR username = ''");
  await pool.query("ALTER TABLE usuarios ALTER COLUMN username SET NOT NULL");
  await pool.query("CREATE UNIQUE INDEX IF NOT EXISTS usuarios_username_unique ON usuarios (LOWER(username))");
}

crearTablas()
    .then(() => console.log("Tablas verificadas/creadas"))
    .catch((err) => console.error("Error al crear tablas:", err));

module.exports = pool;
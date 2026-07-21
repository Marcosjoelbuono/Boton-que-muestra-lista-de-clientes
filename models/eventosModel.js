const pool = require("../database/db");

// obtener eventos
function getEventos(callback) {
    pool.query("SELECT * FROM eventos")
        .then((result) => callback(null, result.rows))
        .catch((err) => callback(err));
}

// crear evento
function createEvento(nombre, callback) {
    pool.query(
        "INSERT INTO eventos (nombre) VALUES ($1) RETURNING id",
        [nombre]
    )
        .then((result) => callback(null, result.rows[0].id))
        .catch((err) => callback(err));
}

// obtener evento por ID
function getEvento(id, callback) {
    pool.query("SELECT * FROM eventos WHERE id = $1", [id])
        .then((result) => callback(null, result.rows[0]))
        .catch((err) => callback(err));
}

// borrar evento (y sus clientes, en cascada)
function deleteEvento(id, callback) {
    pool.query("DELETE FROM clientes WHERE evento_id = $1", [id])
        .then(() => pool.query("DELETE FROM eventos WHERE id = $1", [id]))
        .then(() => callback(null))
        .catch((err) => callback(err));
}

module.exports = {
    getEventos,
    createEvento,
    getEvento,
    deleteEvento
};
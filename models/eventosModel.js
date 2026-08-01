const pool = require("../database/db");

// obtener eventos
function getEventos(callback) {
    pool.query("SELECT * FROM eventos")
        .then((result) => callback(null, result.rows))
        .catch((err) => callback(err));
}

// crear evento
function createEvento(nombre, creador_id, callback) {
    pool.query(
        "INSERT INTO eventos (nombre, creador_id) VALUES ($1, $2) RETURNING id",
        [nombre, creador_id]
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

function getEventosDeUsuario(usuario_id, callback) {
    pool.query(
        `SELECT DISTINCT eventos.*, (eventos.creador_id = $1) AS es_creador
         FROM eventos
         LEFT JOIN clientes ON clientes.evento_id = eventos.id
         WHERE eventos.eliminado = 0
           AND (eventos.creador_id = $1
                OR (clientes.usuario_id = $1 AND (clientes.oculto IS NULL OR clientes.oculto = 0)))`,
        [usuario_id]
    )
        .then((result) => callback(null, result.rows))
        .catch((err) => callback(err));
}

function getEventosCreadosPor(usuario_id, callback) {
    pool.query("SELECT id FROM eventos WHERE creador_id = $1", [usuario_id])
        .then((result) => callback(null, result.rows))
        .catch((err) => callback(err));
}

function getHistorialDeUsuario(usuario_id, callback) {
    pool.query(
        `SELECT DISTINCT eventos.* FROM eventos
         LEFT JOIN clientes ON clientes.evento_id = eventos.id
         WHERE eventos.creador_id = $1 OR clientes.usuario_id = $1
         ORDER BY eventos.creado_en DESC`,
        [usuario_id]
    )
        .then((result) => callback(null, result.rows))
        .catch((err) => callback(err));
}

function marcarEliminado(id, callback) {
    pool.query("UPDATE eventos SET eliminado = 1 WHERE id = $1", [id])
        .then(() => callback(null))
        .catch((err) => callback(err));
}

module.exports = {
    getEventos,
    getEventosDeUsuario,
    createEvento,
    getEvento,
    deleteEvento,
    getEventosCreadosPor,
    getHistorialDeUsuario,
    marcarEliminado
};
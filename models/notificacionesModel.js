const pool = require("../database/db");

function crearNotificacion(usuario_id, mensaje, evento_id, callback) {
    pool.query(
        "INSERT INTO notificaciones (usuario_id, mensaje, evento_id) VALUES ($1, $2, $3)",
        [usuario_id, mensaje, evento_id]
    )
        .then(() => callback(null))
        .catch((err) => callback(err));
}

function getNotificaciones(usuario_id, callback) {
    pool.query(
        "SELECT * FROM notificaciones WHERE usuario_id = $1 ORDER BY fecha DESC",
        [usuario_id]
    )
        .then((result) => callback(null, result.rows))
        .catch((err) => callback(err));
}

function contarNoLeidas(usuario_id, callback) {
    pool.query(
        "SELECT COUNT(*) FROM notificaciones WHERE usuario_id = $1 AND leida = 0",
        [usuario_id]
    )
        .then((result) => callback(null, parseInt(result.rows[0].count)))
        .catch((err) => callback(err));
}

function marcarTodasLeidas(usuario_id, callback) {
    pool.query(
        "UPDATE notificaciones SET leida = 1 WHERE usuario_id = $1",
        [usuario_id]
    )
        .then(() => callback(null))
        .catch((err) => callback(err));
}

function eliminarPorEvento(evento_id, callback) {
    console.log("Borrando TODAS las notificaciones del evento:", evento_id);

    pool.query("DELETE FROM notificaciones WHERE evento_id = $1", [evento_id])
        .then((result) => {
            console.log("Notificaciones borradas:", result.rowCount);
            callback(null);
        })
        .catch((err) => callback(err));
}

function eliminarPorEventoYUsuario(evento_id, usuario_id, callback) {
    console.log("Borrando notificación puntual - evento:", evento_id, "usuario:", usuario_id);

    pool.query(
        "DELETE FROM notificaciones WHERE evento_id = $1 AND usuario_id = $2",
        [evento_id, usuario_id]
    )
        .then((result) => {
            console.log("Notificaciones borradas:", result.rowCount);
            callback(null);
        })
        .catch((err) => callback(err));
}

function eliminarTodasDeUsuario(usuario_id, callback) {
    pool.query("DELETE FROM notificaciones WHERE usuario_id = $1", [usuario_id])
        .then(() => callback(null))
        .catch((err) => callback(err));
}

module.exports = {
    crearNotificacion,
    getNotificaciones,
    contarNoLeidas,
    marcarTodasLeidas,
    eliminarPorEvento,
    eliminarPorEventoYUsuario,
    eliminarTodasDeUsuario
};


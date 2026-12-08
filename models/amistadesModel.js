const pool = require("../database/db");

// Buscar usuario por email (para pedir amistad)
function buscarUsuarioPorEmail(email, callback) {
    pool.query(
        "SELECT id, nombre, email, username FROM usuarios WHERE LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($1)",
        [email]
    )
        .then((result) => callback(null, result.rows[0]))
        .catch((err) => callback(err));
}

// Verificar si ya existe una relación (pendiente, aceptada o rechazada) entre 2 usuarios
function buscarRelacion(usuario_id, amigo_id, callback) {
    pool.query(
        `SELECT * FROM amistades
         WHERE (usuario_id = $1 AND amigo_id = $2)
            OR (usuario_id = $2 AND amigo_id = $1)`,
        [usuario_id, amigo_id]
    )
        .then((result) => callback(null, result.rows[0]))
        .catch((err) => callback(err));
}

// Crear pedido de amistad
function crearSolicitud(usuario_id, amigo_id, callback) {
    pool.query(
        "INSERT INTO amistades (usuario_id, amigo_id, estado) VALUES ($1, $2, 'pendiente')",
        [usuario_id, amigo_id]
    )
        .then(() => callback(null))
        .catch((err) => callback(err));
}

// Solicitudes pendientes que me llegaron a mí
function getSolicitudesPendientes(usuario_id, callback) {
    pool.query(
        `SELECT amistades.id, usuarios.nombre, usuarios.email
         FROM amistades
         JOIN usuarios ON usuarios.id = amistades.usuario_id
         WHERE amistades.amigo_id = $1 AND amistades.estado = 'pendiente'`,
        [usuario_id]
    )
        .then((result) => callback(null, result.rows))
        .catch((err) => callback(err));
}

// Responder (aceptar o rechazar)
function responderSolicitud(id, nuevoEstado, callback) {
    pool.query("UPDATE amistades SET estado = $1 WHERE id = $2", [nuevoEstado, id])
        .then(() => callback(null))
        .catch((err) => callback(err));
}

// Lista de amigos confirmados de un usuario
function getAmigos(usuario_id, callback) {
    pool.query(
        `SELECT usuarios.id, usuarios.nombre, usuarios.email
         FROM amistades
         JOIN usuarios ON usuarios.id = 
             CASE WHEN amistades.usuario_id = $1 THEN amistades.amigo_id
                  ELSE amistades.usuario_id END
         WHERE (amistades.usuario_id = $1 OR amistades.amigo_id = $1)
           AND amistades.estado = 'aceptada'`,
        [usuario_id]
    )
        .then((result) => callback(null, result.rows))
        .catch((err) => callback(err));
}

function eliminarAmistad(usuario_id, amigo_id, callback) {
    pool.query(
        `DELETE FROM amistades
         WHERE (usuario_id = $1 AND amigo_id = $2)
            OR (usuario_id = $2 AND amigo_id = $1)`,
        [usuario_id, amigo_id]
    )
        .then(() => callback(null))
        .catch((err) => callback(err));
}

function eliminarTodasDeUsuario(usuario_id, callback) {
    pool.query(
        "DELETE FROM amistades WHERE usuario_id = $1 OR amigo_id = $1",
        [usuario_id]
    )
        .then(() => callback(null))
        .catch((err) => callback(err));
}

function actualizarUsername(usuario_id, username, callback) {
  pool.query("UPDATE usuarios SET username = $1 WHERE id = $2", [username, usuario_id])
    .then(() => callback(null))
    .catch((err) => callback(err));
}

module.exports = {
    buscarUsuarioPorEmail,
    buscarRelacion,
    crearSolicitud,
    getSolicitudesPendientes,
    responderSolicitud,
    getAmigos,
    eliminarAmistad,
    eliminarTodasDeUsuario,
      actualizarUsername
};

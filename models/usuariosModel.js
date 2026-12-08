const pool = require("../database/db");
const crypto = require("crypto");

function crearUsuario(nombre, username, email, password, callback) {
    pool.query(
        "INSERT INTO usuarios (nombre, username, email, password) VALUES ($1, $2, $3, $4)",
        [nombre, username, email, password]
    )
        .then(() => callback(null))
        .catch((err) => callback(err));
}

function buscarPorEmail(email, callback) {
    pool.query("SELECT * FROM usuarios WHERE email = $1", [email])
        .then((result) => callback(null, result.rows[0]))
        .catch((err) => callback(err));
}

function buscarPorId(id, callback) {
    pool.query("SELECT * FROM usuarios WHERE id = $1", [id])
        .then((result) => callback(null, result.rows[0]))
        .catch((err) => callback(err));
}


function guardarTokenVerificacion(usuario_id, callback) {
    const token = crypto.randomBytes(20).toString("hex");

    pool.query("UPDATE usuarios SET token_verificacion = $1 WHERE id = $2", [token, usuario_id])
        .then(() => callback(null, token))
        .catch((err) => callback(err));
}

function verificarPorToken(token, callback) {
    pool.query(
        "UPDATE usuarios SET verificado = 1, token_verificacion = NULL WHERE token_verificacion = $1 RETURNING id",
        [token]
    )
        .then((result) => callback(null, result.rows[0]))
        .catch((err) => callback(err));
}

function guardarTokenReset(email, callback) {
    const token = crypto.randomBytes(20).toString("hex");

    pool.query("UPDATE usuarios SET token_reset = $1 WHERE email = $2 RETURNING id", [token, email])
        .then((result) => callback(null, result.rows[0], token))
        .catch((err) => callback(err));
}

function resetearPassword(token, nuevaPassword, callback) {
    pool.query(
        "UPDATE usuarios SET password = $1, token_reset = NULL WHERE token_reset = $2 RETURNING id",
        [nuevaPassword, token]
    )
        .then((result) => callback(null, result.rows[0]))
        .catch((err) => callback(err));
}

function eliminarUsuario(id, callback) {
    pool.query("DELETE FROM usuarios WHERE id = $1", [id])
        .then(() => callback(null))
        .catch((err) => callback(err));
}

module.exports = {
    crearUsuario,
    buscarPorEmail,
    buscarPorId,
    guardarTokenVerificacion,
    verificarPorToken,
    guardarTokenReset,
    resetearPassword,
    eliminarUsuario
};
const pool = require("../database/db");

function crearUsuario(nombre, email, password, callback) {
    pool.query(
        "INSERT INTO usuarios (nombre, email, password) VALUES ($1, $2, $3)",
        [nombre, email, password]
    )
        .then(() => callback(null))
        .catch((err) => callback(err));
}

function buscarPorEmail(email, callback) {
    pool.query("SELECT * FROM usuarios WHERE email = $1", [email])
        .then((result) => callback(null, result.rows[0]))
        .catch((err) => callback(err));
}

module.exports = {
    crearUsuario,
    buscarPorEmail
};
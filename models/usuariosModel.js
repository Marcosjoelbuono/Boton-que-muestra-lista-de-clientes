const db = require("../database/db");

function crearUsuario(nombre, email, password, callback) {
    db.run(
        "INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)",
        [nombre, email, password],
        callback
    );
}

function buscarPorEmail(email, callback) {
    db.get(
        "SELECT * FROM usuarios WHERE email = ?",
        [email],
        callback
    );
}

module.exports = {
    crearUsuario,
    buscarPorEmail
};
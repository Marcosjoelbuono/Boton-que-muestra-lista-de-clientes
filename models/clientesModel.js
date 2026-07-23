const pool = require("../database/db");

// 🔹 Traer todos los clientes
function getClientes(callback) {
    pool.query("SELECT * FROM clientes")
        .then((result) => callback(null, result.rows))
        .catch((err) => callback(err));
}

// 🔹 Agregar cliente
function addCliente(nombre, deuda, pago, evento_id, callback) {
    pool.query(
        "INSERT INTO clientes (nombre, deuda, pago, evento_id) VALUES ($1, $2, $3, $4) RETURNING id",
        [nombre, deuda, pago, evento_id]
    )
        .then((result) => callback(null, result.rows[0].id))
        .catch((err) => callback(err));
}

// 🔹 Borrar cliente
function deleteCliente(id, callback) {
    pool.query("DELETE FROM clientes WHERE id = $1", [id])
        .then(() => callback(null))
        .catch((err) => callback(err));
}

// 🔹 Actualizar pago
function updatePago(id, pago, callback) {
    pool.query("UPDATE clientes SET pago = $1 WHERE id = $2", [pago, id])
        .then(() => callback(null))
        .catch((err) => callback(err));
}

// 🔹 Actualizar deuda
function updateDeuda(id, deuda, callback) {

    console.log("UPDATE:", id, deuda);

    pool.query("UPDATE clientes SET deuda = $1 WHERE id = $2", [deuda, id])
        .then((result) => {
            console.log("Filas modificadas:", result.rowCount);
            callback(null);
        })
        .catch((err) => callback(err));
}

// 🔹 Traer clientes de un evento puntual
function getByEvento(evento_id, callback) {
    pool.query("SELECT * FROM clientes WHERE evento_id = $1", [evento_id])
        .then((result) => callback(null, result.rows))
        .catch((err) => callback(err));
}

function getMiParticipacion(evento_id, usuario_id, callback) {
    pool.query(
        "SELECT * FROM clientes WHERE evento_id = $1 AND usuario_id = $2",
        [evento_id, usuario_id]
    )
        .then((result) => callback(null, result.rows[0]))
        .catch((err) => callback(err));
}

module.exports = {
    getClientes,
    addCliente,
    deleteCliente,
    updatePago,
    updateDeuda,
    getByEvento,
    getMiParticipacion

};
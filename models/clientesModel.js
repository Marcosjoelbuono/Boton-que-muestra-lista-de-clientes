const db = require("../database/db");

// 🔹 Traer todos los clientes
function getClientes(callback) {
    db.all("SELECT * FROM clientes", [], (err, rows) => {
        callback(err, rows);
    });
}

// 🔹 Agregar cliente
function addCliente(nombre, deuda, pago, evento_id, callback) {
    db.run(
        "INSERT INTO clientes (nombre, deuda, pago, evento_id) VALUES (?, ?, ?, ?)",
        [nombre, deuda, pago, evento_id],
        function (err) {
            callback(err, this.lastID);
        }
    );
}

// 🔹 Borrar cliente
function deleteCliente(id, callback) {
    db.run("DELETE FROM clientes WHERE id = ?", [id], callback);
}

// 🔹 Actualizar pago
function updatePago(id, pago, callback) {
    db.run(
        "UPDATE clientes SET pago = ? WHERE id = ?",
        [pago, id],
        callback
    );
}

// 🔹 Actualizar deuda
function updateDeuda(id, deuda, callback) {

    console.log("UPDATE:", id, deuda);

    db.run(
        "UPDATE clientes SET deuda = ? WHERE id = ?",
        [deuda, id],
        function (err) {

            console.log("Filas modificadas:", this.changes);

            callback(err);
        }
    );
}

function getByEvento(evento_id, callback) {
    db.all(
        "SELECT * FROM clientes WHERE evento_id = ?",
        [evento_id],
        callback
    );
}

module.exports = {
    getClientes,
    addCliente,
    deleteCliente,
    updatePago,
    updateDeuda,
    getByEvento

};
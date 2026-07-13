const db = require("../database/db");

// obtener eventos
function getEventos(callback) {
    db.all("SELECT * FROM eventos", [], callback);
}

// crear evento
function createEvento(nombre, callback) {
    db.run(
        "INSERT INTO eventos (nombre) VALUES (?)",
        [nombre],
        function (err) {
            callback(err, this.lastID);
        }
    );
}

// obtener evento por ID
function getEvento(id, callback) {
    db.get("SELECT * FROM eventos WHERE id = ?", [id], callback);
}



module.exports = {
    getEventos,
    createEvento,
    getEvento
};
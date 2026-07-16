const Eventos = require("../models/eventosModel");
const Clientes = require("../models/clientesModel");

// 🔹 Mostrar lista de eventos
function getEventos(req, res) {

    Eventos.getEventos((err, eventos) => {

        if (err) {
            return res.status(500).send("Error");
        }

        res.render("eventos", { eventos });

    });

}

// crear evento
function createEvento(req, res) {

    const { nombre } = req.body;

    Eventos.createEvento(nombre, (err) => {
        if (err) return res.status(500).send("Error");

        res.redirect("/eventos");
    });
}

// entrar a evento
function getEvento(req, res) {

    const id = req.params.id;

    Eventos.getEvento(id, (err, evento) => {

        if (err) {
            console.log("ERROR en Eventos.getEvento:", err);
            return res.status(500).send("Error");
        }

        Clientes.getByEvento(id, (err, clientes) => {

            if (err) {
                console.log("ERROR en Clientes.getByEvento:", err);
                return res.status(500).send("Error");
            }

            res.render("evento", { evento, clientes });
        });
    });
}

function deleteEvento(req, res) {
    const id = req.params.id;
    Eventos.deleteEvento(id, (err) => {
        if (err) return res.status(500).send("Error al borrar evento");
        res.redirect("/eventos");
    });
}

module.exports = {
    getEventos,
    createEvento,
    getEvento,
    deleteEvento
};
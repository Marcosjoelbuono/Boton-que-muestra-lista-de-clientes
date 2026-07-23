const Eventos = require("../models/eventosModel");
const Clientes = require("../models/clientesModel");

// 🔹 Mostrar lista de eventos
function getEventos(req, res) {
    const usuario_id = req.session.usuario.id;

    Eventos.getEventosDeUsuario(usuario_id, (err, eventos) => {
        if (err) return res.status(500).send("Error");
        res.render("eventos", { eventos });
    });
}

// crear evento
function createEvento(req, res) {
    const { nombre } = req.body;
    const creador_id = req.session.usuario.id;

    Eventos.createEvento(nombre, creador_id, (err) => {
        if (err) {
            console.log("ERROR createEvento:", err);
            return res.status(500).send("Error");
        }
        res.redirect("/eventos");
    });
}

function getEvento(req, res) {

    const id = req.params.id;
    const usuarioLogueado = req.session.usuario.id;

    Eventos.getEvento(id, (err, evento) => {

        if (err) {
            console.log("ERROR Eventos.getEvento:", err);
            return res.status(500).send("Error");
        }

        const esCreador = evento.creador_id === usuarioLogueado;

        if (esCreador) {
            Clientes.getByEvento(id, (err, clientes) => {
                if (err) {
                    console.log("ERROR Clientes.getByEvento:", err);
                    return res.status(500).send("Error");
                }
                res.render("evento", { evento, clientes, esCreador, miParticipacion: null });
            });
        } else {
            Clientes.getMiParticipacion(id, usuarioLogueado, (err, miParticipacion) => {
                if (err) {
                    console.log("ERROR Clientes.getMiParticipacion:", err);
                    return res.status(500).send("Error");
                }
                res.render("evento", { evento, clientes: [], esCreador, miParticipacion });
            });
        }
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
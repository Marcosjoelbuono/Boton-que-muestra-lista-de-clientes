const Eventos = require("../models/eventosModel");
const Clientes = require("../models/clientesModel");
const Notificaciones = require("../models/notificacionesModel");

// 🔹 Mostrar lista de eventos
function getEventos(req, res) {
    const usuario_id = req.session.usuario.id;

    Eventos.getEventosDeUsuario(usuario_id, (err, eventos) => {
        if (err) return res.status(500).send("Error");

        Notificaciones.contarNoLeidas(usuario_id, (err, noLeidas) => {
            if (err) return res.status(500).send("Error");
            res.render("eventos", { eventos, noLeidas });
        });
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

const Amistades = require("../models/amistadesModel");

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
                if (err) return res.status(500).send("Error");

                Amistades.getAmigos(usuarioLogueado, (err, amigos) => {
                    if (err) return res.status(500).send("Error");
                    res.render("evento", { evento, clientes, esCreador, miParticipacion: null, amigos });
                });
            });
        } else {
            Clientes.getMiParticipacion(id, usuarioLogueado, (err, miParticipacion) => {
                if (err) return res.status(500).send("Error");
                res.render("evento", { evento, clientes: [], esCreador, miParticipacion, amigos: [] });
            });
        }
    });
}

function deleteEvento(req, res) {
    const id = req.params.id;
    const usuarioLogueado = req.session.usuario.id;

    Eventos.getEvento(id, (err, evento) => {
        if (err) {
            console.log("ERROR getEvento en deleteEvento:", err);
            return res.status(500).send("Error");
        }
        if (!evento) return res.status(404).send("Evento no encontrado");

        if (evento.creador_id === usuarioLogueado) {
            // el creador: NO se borra de verdad, se marca como eliminado
            // (sigue existiendo en /historial hasta que se cumplan los 50 días reales)
            Notificaciones.eliminarPorEvento(id, (err) => {
                if (err) console.log("Error al borrar notificaciones:", err);

                Eventos.marcarEliminado(id, (err) => {
                    if (err) {
                        console.log("ERROR marcarEliminado:", err);
                        return res.status(500).send("Error al eliminar evento");
                    }
                    res.redirect("/eventos");
                });
            });
        } else {
            // un participante: se oculta, y se borra solo SU notificación (sin cambios acá)
            Notificaciones.eliminarPorEventoYUsuario(id, usuarioLogueado, (err) => {
                if (err) console.log("Error al borrar notificación:", err);

                Clientes.ocultarParaUsuario(id, usuarioLogueado, (err) => {
                    if (err) {
                        console.log("ERROR ocultarParaUsuario:", err);
                        return res.status(500).send("Error");
                    }
                    res.redirect("/eventos");
                });
            });
        }
    });
}

function verHistorial(req, res) {
    const usuario_id = req.session.usuario.id;

    Eventos.getHistorialDeUsuario(usuario_id, (err, eventos) => {
        if (err) return res.status(500).send("Error");
        res.render("historial", { eventos });
    });
}

module.exports = {
    getEventos,
    createEvento,
    getEvento,
    deleteEvento,
    verHistorial
};
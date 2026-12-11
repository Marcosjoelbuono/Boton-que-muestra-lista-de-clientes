const Eventos = require("../models/eventosModel");
const Clientes = require("../models/clientesModel");

function cargarEvento(req, res, next) {
    const eventId = Number(req.params.id);
    const userId = req.session.usuario.id;
    if (!Number.isSafeInteger(eventId) || eventId < 1) return res.status(404).send("Evento no encontrado");

    Eventos.getEvento(eventId, (err, evento) => {
        if (err) return res.status(500).send("Error al consultar el evento");
        if (!evento || Number(evento.eliminado) === 1) return res.status(404).send("Evento no encontrado");

        req.evento = evento;
        req.esCreador = String(evento.creador_id) === String(userId);
        if (req.esCreador) return next();

        Clientes.getMiParticipacion(eventId, userId, (error, participacion) => {
            if (error) return res.status(500).send("Error al consultar tu participación");
            if (!participacion || Number(participacion.oculto) === 1) return res.status(404).send("Evento no encontrado");
            req.participacion = participacion;
            next();
        });
    });
}

function soloCreador(req, res, next) {
    if (!req.esCreador) return res.status(403).send("Solo la persona creadora puede modificar este evento");
    next();
}

function requiereParticipacion(req, res, next) {
    Clientes.getMiParticipacion(req.evento.id, req.session.usuario.id, (err, participacion) => {
        if (err) return res.status(500).send("Error al consultar tu participación");
        if (!participacion || Number(participacion.oculto) === 1) return res.status(403).send("No tenés permiso para esta acción");
        req.participacion = participacion;
        next();
    });
}

module.exports = { cargarEvento, soloCreador, requiereParticipacion };

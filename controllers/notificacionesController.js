const Notificaciones = require("../models/notificacionesModel");

function verNotificaciones(req, res) {
    const usuario_id = req.session.usuario.id;

    Notificaciones.getNotificaciones(usuario_id, (err, notificaciones) => {
        if (err) return res.status(500).send("Error");

        Notificaciones.marcarTodasLeidas(usuario_id, (err) => {
            res.render("notificaciones", { notificaciones });
        });
    });
}

module.exports = { verNotificaciones };
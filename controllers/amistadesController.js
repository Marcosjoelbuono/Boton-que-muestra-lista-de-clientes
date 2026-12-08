const Amistades = require("../models/amistadesModel");

// Mostrar el panel (amigos + solicitudes pendientes)
function panelAmistad(req, res) {
    const usuario_id = req.session.usuario.id;

    Amistades.getAmigos(usuario_id, (err, amigos) => {
        if (err) return res.status(500).send("Error");

        Amistades.getSolicitudesPendientes(usuario_id, (err, solicitudes) => {
            if (err) return res.status(500).send("Error");

            res.render("amistades", { amigos, solicitudes, mensaje: null });
        });
    });
}

// Buscar por email y enviar solicitud
function enviarSolicitud(req, res) {
    const usuario_id = req.session.usuario.id;
    const { email } = req.body;

    Amistades.buscarUsuarioPorEmail(email, (err, encontrado) => {
        if (err) return res.status(500).send("Error");

        if (!encontrado) {
            return mostrarConMensaje(req, res, "Ese email no existe.");
        }

        if (encontrado.id === usuario_id) {
            return mostrarConMensaje(req, res, "No podés agregarte a vos mismo.");
        }

        Amistades.buscarRelacion(usuario_id, encontrado.id, (err, relacion) => {
            if (err) return res.status(500).send("Error");

            if (relacion) {
                return mostrarConMensaje(req, res, "Ya existe una relación con ese usuario.");
            }

            Amistades.crearSolicitud(usuario_id, encontrado.id, (err) => {
                if (err) return res.status(500).send("Error");
                res.redirect("/amistades");
            });
        });
    });
}

// Helper: re-renderiza el panel mostrando un mensaje de error
function mostrarConMensaje(req, res, mensaje) {
    const usuario_id = req.session.usuario.id;

    Amistades.getAmigos(usuario_id, (err, amigos) => {
        Amistades.getSolicitudesPendientes(usuario_id, (err, solicitudes) => {
            res.render("amistades", { amigos, solicitudes, mensaje });
        });
    });
}

// Aceptar o rechazar
function responderSolicitud(req, res) {
    const { id, accion } = req.body;
    const nuevoEstado = accion === "aceptar" ? "aceptada" : "rechazada";

    Amistades.responderSolicitud(id, nuevoEstado, (err) => {
        if (err) return res.status(500).send("Error");
        res.redirect("/amistades");
    });
}

function eliminarAmigo(req, res) {
    const usuario_id = req.session.usuario.id;
    const { amigo_id } = req.body;

    Amistades.eliminarAmistad(usuario_id, amigo_id, (err) => {
        if (err) return res.status(500).send("Error");
        res.redirect("/amistades");
    });
}

module.exports = {
    panelAmistad,
    enviarSolicitud,
     eliminarAmigo,
    responderSolicitud
   
};
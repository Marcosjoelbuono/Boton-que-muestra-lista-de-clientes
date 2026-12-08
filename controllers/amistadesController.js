const Amistades = require("../models/amistadesModel");
const Notificaciones = require("../models/notificacionesModel");

// Mostrar el panel (amigos + solicitudes pendientes)
function panelAmistad(req, res) {
    const usuario_id = req.session.usuario.id;

    Amistades.getAmigos(usuario_id, (err, amigos) => {
        if (err) return res.status(500).send("Error");

        Amistades.getSolicitudesPendientes(usuario_id, (err, solicitudes) => {
            if (err) return res.status(500).send("Error");

                            res.render("amistades", { amigos, solicitudes, mensaje: null, username: req.session.usuario.username });
        });
    });
}

// Buscar por email y enviar solicitud
function enviarSolicitud(req, res) {
    const usuario_id = req.session.usuario.id;
    const email = String(req.body.email || "").trim();

    if (!email) return mostrarConMensaje(req, res, "Ingresá un correo o nombre de usuario.");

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
                const nombreSolicitante = req.session.usuario.username || req.session.usuario.nombre || "Un usuario";
                Notificaciones.crearNotificacion(
                    encontrado.id,
                    `${nombreSolicitante} te envió una solicitud de amistad`,
                    null,
                    (errorNotificacion) => {
                        if (errorNotificacion) console.error("Error al notificar solicitud de amistad:", errorNotificacion);
                        res.redirect("/amistades");
                    }
                );
            });
        });
    });
}

// Helper: re-renderiza el panel mostrando un mensaje de error
function mostrarConMensaje(req, res, mensaje) {
    const usuario_id = req.session.usuario.id;

    Amistades.getAmigos(usuario_id, (err, amigos) => {
        Amistades.getSolicitudesPendientes(usuario_id, (err, solicitudes) => {
                            res.render("amistades", { amigos, solicitudes, mensaje, username: req.session.usuario.username });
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

function cambiarUsername(req, res) {
  const username = String(req.body.username || "").trim().toLowerCase();

  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return mostrarConMensaje(req, res, "Usá entre 3 y 20 letras, números o guion bajo.");
  }

  Amistades.actualizarUsername(req.session.usuario.id, username, (err) => {
    if (err && err.code === "23505") {
      return mostrarConMensaje(req, res, "Ese nombre de usuario ya está ocupado.");
    }
    if (err) return res.status(500).send("Error al actualizar el nombre de usuario.");

    req.session.usuario.username = username;
    mostrarConMensaje(req, res, "Nombre de usuario actualizado.");
  });
}

module.exports = {
    panelAmistad,
    enviarSolicitud,
     eliminarAmigo,
    responderSolicitud,
      cambiarUsername
   
};

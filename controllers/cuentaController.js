const Usuarios = require("../models/usuariosModel");
const Eventos = require("../models/eventosModel");
const Clientes = require("../models/clientesModel");
const Amistades = require("../models/amistadesModel");
const Notificaciones = require("../models/notificacionesModel");

function mostrarEliminarCuenta(req, res) {
    res.render("eliminar-cuenta", { mensaje: null });
}

function eliminarCuenta(req, res) {
    const usuario_id = req.session.usuario.id;
    const { password } = req.body;

    if (req.session.usuario.password !== password) {
        return res.render("eliminar-cuenta", { mensaje: "Contraseña incorrecta" });
    }

    Eventos.getEventosCreadosPor(usuario_id, (err, eventos) => {
        if (err) return res.status(500).send("Error");

        let pendientes = eventos.length;

        function continuarBorrado() {
            Clientes.anonimizarParticipaciones(usuario_id, (err) => {
                if (err) console.log("Error anonimizando participaciones:", err);

                Amistades.eliminarTodasDeUsuario(usuario_id, (err) => {
                    if (err) console.log("Error borrando amistades:", err);

                    Notificaciones.eliminarTodasDeUsuario(usuario_id, (err) => {
                        if (err) console.log("Error borrando notificaciones:", err);

                        Usuarios.eliminarUsuario(usuario_id, (err) => {
                            if (err) return res.status(500).send("Error al eliminar cuenta");

                            req.session.destroy(() => {
                                res.redirect("/login");
                            });
                        });
                    });
                });
            });
        }

        if (pendientes === 0) return continuarBorrado();

        eventos.forEach((evento) => {
            Notificaciones.eliminarPorEvento(evento.id, (err) => {
                if (err) console.log(err);

                Eventos.deleteEvento(evento.id, (err) => {
                    if (err) console.log(err);
                    pendientes--;
                    if (pendientes === 0) continuarBorrado();
                });
            });
        });
    });
}

module.exports = { mostrarEliminarCuenta, eliminarCuenta };
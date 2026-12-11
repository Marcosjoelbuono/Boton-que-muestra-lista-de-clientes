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

    Usuarios.buscarPorId(usuario_id, (errorUsuario, usuario) => {
        if (errorUsuario) return res.status(500).send("Error al validar la cuenta");
        if (!usuario) return res.redirect("/login");
        Usuarios.validarPassword(password, usuario.password, (errorPassword, valido) => {
            if (errorPassword) return res.status(500).send("Error al validar la contraseña");
            if (!valido) return res.render("eliminar-cuenta", { mensaje: "Contraseña incorrecta" });
            borrarCuentaValidada(req, res, usuario_id);
        });
    });
}

function borrarCuentaValidada(req, res, usuario_id) {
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

const Clientes = require("../models/clientesModel");
const Usuarios = require("../models/usuariosModel");
const Notificaciones = require("../models/notificacionesModel");
const Eventos = require("../models/eventosModel");
const Amistades = require("../models/amistadesModel");
const path = require("path");
const { parseImporteCentavos } = require("../utils/dinero");

function addCliente(req, res) {
    const { nombre, amigo_id } = req.body;
    const evento_id = req.params.id;

    if (amigo_id) {
        // se eligió un amigo de la lista
        Usuarios.buscarPorId(amigo_id, (err, usuario) => {
            if (err) return res.status(500).send("Error");
            if (!usuario) return res.status(400).send("Amigo no encontrado");

            Amistades.getAmigos(req.session.usuario.id, (errorAmigos, amigos) => {
                if (errorAmigos) return res.status(500).send("Error al comprobar la amistad");
                if (!amigos.some((amigo) => String(amigo.id) === String(usuario.id))) {
                    return res.status(403).send("Solo podés invitar amistades aceptadas");
                }

                Clientes.addCliente(usuario.nombre, 0, 0, evento_id, usuario.id, (err) => {
                    if (err) return res.status(500).send("Error al agregar cliente");

                    Notificaciones.crearNotificacion(
                        usuario.id,
                        "Te agregaron a un evento",
                        evento_id,
                        (err) => { if (err) console.log("Error al notificar:", err); }
                    );

                    res.redirect("/eventos/" + evento_id);
                });
            });
        });
    } else {
        // se escribió un nombre suelto
        if (!nombre || !evento_id) {
            return res.status(400).send("Faltan datos");
        }

        Clientes.addCliente(nombre, 0, 0, evento_id, null, (err) => {
            if (err) return res.status(500).send("Error al agregar cliente");
            res.redirect("/eventos/" + evento_id);
        });
    }
}

function deleteCliente(req, res) {
    const { id } = req.body;
    const evento_id = req.params.id;

    Clientes.deleteCliente(id, evento_id, (err) => {
        if (err) return res.status(500).send("Error al borrar cliente");
        res.redirect("/eventos/" + evento_id);
    });
}

function togglePago(req, res) {
    const { id } = req.body;
    const evento_id = req.params.id;

    Clientes.togglePago(id, evento_id, (err, cliente) => {
        if (err) return res.status(500).send("Error al actualizar pago");
        if (!cliente) return res.status(404).send("Participante no encontrado");
        res.redirect("/eventos/" + evento_id);
    });
}

function dividirGastos(req, res) {
    const totalCentavos = parseImporteCentavos(req.body.monto);
    const evento_id = req.params.id;

    if (totalCentavos === null) {
        return res.status(400).send("Ingresá un monto igual o mayor a cero, con hasta dos decimales.");
    }

    Clientes.repartirDeuda(evento_id, totalCentavos, (err, cantidad) => {
        if (err?.code === "TOTAL_BELOW_PAID") {
            return res.status(400).send("El total ingresado no puede ser menor que los importes ya pagados.");
        }
        if (err?.code === "NO_PENDING_PARTICIPANTS") {
            return res.status(400).send("No quedan participantes pendientes para repartir el saldo.");
        }
        if (err) return res.status(500).send("No se pudo actualizar el reparto");
        res.redirect("/eventos/" + evento_id);
    });
}

function subirComprobante(req, res) {
    const evento_id = req.params.id;
    const usuario_id = req.session.usuario.id;

    if (!req.file) {
        return res.status(400).send("No se subió ningún archivo");
    }

    const nombreArchivo = req.file.filename;

    Clientes.getMiParticipacion(evento_id, usuario_id, (err, miParticipacion) => {
        if (err) return res.status(500).send("Error");
        if (!miParticipacion) return res.status(404).send("No participás de este evento");

        Clientes.actualizarComprobante(miParticipacion.id, nombreArchivo, (err) => {
            if (err) return res.status(500).send("Error al guardar comprobante");

            Eventos.getEvento(evento_id, (err, evento) => {
                if (!err && evento) {
                    Notificaciones.crearNotificacion(
                        evento.creador_id,
                        req.session.usuario.nombre + " subió un comprobante de pago",
                        evento_id,
                        (err) => { if (err) console.log("Error al notificar comprobante:", err); }
                    );
                }
                res.redirect("/eventos/" + evento_id);
            });
        });
    });
}

function verComprobante(req, res) {
    const evento_id = req.params.id;
    const cliente_id = req.params.clienteId;
    Clientes.getByIdInEvent(cliente_id, evento_id, (err, cliente) => {
        if (err) return res.status(500).send("Error al consultar el comprobante");
        if (!cliente || !cliente.comprobante) return res.status(404).send("Comprobante no encontrado");
        if (!req.esCreador && String(cliente.usuario_id) !== String(req.session.usuario.id)) {
            return res.status(403).send("No tenés permiso para ver este comprobante");
        }

        const nombre = path.basename(cliente.comprobante);
        const archivo = path.join(__dirname, "..", "uploads", "comprobantes", nombre);
        res.set("Cache-Control", "private, no-store");
        res.sendFile(archivo, (error) => {
            if (error && !res.headersSent) res.status(error.code === "ENOENT" ? 404 : 500).send("No se pudo abrir el comprobante");
        });
    });
}


module.exports = {
    addCliente,
    deleteCliente,
    togglePago,
    dividirGastos,
    subirComprobante,
    verComprobante
};

const Clientes = require("../models/clientesModel");
const Usuarios = require("../models/usuariosModel");
const Notificaciones = require("../models/notificacionesModel");
const Eventos = require("../models/eventosModel");

function addCliente(req, res) {
    const { nombre, amigo_id } = req.body;
    const evento_id = req.params.id;

    if (amigo_id) {
        // se eligió un amigo de la lista
        Usuarios.buscarPorId(amigo_id, (err, usuario) => {
            if (err) return res.status(500).send("Error");
            if (!usuario) return res.status(400).send("Amigo no encontrado");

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

    Clientes.deleteCliente(id, (err) => {
        if (err) return res.status(500).send("Error al borrar cliente");
        res.redirect("/eventos/" + evento_id);
    });
}

function togglePago(req, res) {
    const { id, pago } = req.body;
    const evento_id = req.params.id;
    const nuevoEstado = pago == 1 ? 0 : 1;

    Clientes.updatePago(id, nuevoEstado, (err) => {
        if (err) return res.status(500).send("Error al actualizar pago");
        res.redirect("/eventos/" + evento_id);
    });
}

function updateDeuda(req, res) {
    const { id, deuda } = req.body;
    const evento_id = req.params.id;

    Clientes.updateDeuda(id, deuda, (err) => {
        if (err) return res.status(500).send("Error al actualizar deuda");
        res.redirect("/eventos/" + evento_id);
    });
}

function dividirGastos(req, res) {
    const monto = Number(req.body.monto);
    const evento_id = req.params.id;

    Clientes.getByEvento(evento_id, (err, clientes) => {
        if (err) return res.status(500).send("Error");

        const participantes = clientes.filter(c => c.pago === 0 || c.pago === "0" || !c.pago);
        const cantidad = participantes.length;

        if (cantidad === 0) return res.redirect("/eventos/" + evento_id);

        const division = monto / cantidad;
        let pendientes = clientes.length;

        clientes.forEach((c) => {
            let deudaNueva = 0;
            if (c.pago === 0 || c.pago === "0" || !c.pago) deudaNueva = division;

            Clientes.updateDeuda(c.id, deudaNueva, (err) => {
                if (err) console.log(err);
                pendientes--;
                if (pendientes === 0) res.redirect("/eventos/" + evento_id);
            });
        });
    });
}

function subirComprobante(req, res) {
    const evento_id = req.params.id;
    const usuario_id = req.session.usuario.id;

    if (!req.file) {
        return res.status(400).send("No se subió ningún archivo");
    }

    const rutaArchivo = "/uploads/comprobantes/" + req.file.filename;

    Clientes.getMiParticipacion(evento_id, usuario_id, (err, miParticipacion) => {
        if (err) return res.status(500).send("Error");
        if (!miParticipacion) return res.status(404).send("No participás de este evento");

        Clientes.actualizarComprobante(miParticipacion.id, rutaArchivo, (err) => {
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


module.exports = {
    addCliente,
    deleteCliente,
    togglePago,
    updateDeuda,
    dividirGastos,
    subirComprobante
};
const Clientes = require("../models/clientesModel");

function addCliente(req, res) {
    const { nombre, deuda, pago } = req.body;
    const evento_id = req.params.id;

    if (!nombre || !evento_id) {
        return res.status(400).send("Faltan datos");
    }

    Clientes.addCliente(nombre, deuda, pago, evento_id, (err) => {
        if (err) return res.status(500).send("Error al agregar cliente");
        res.redirect("/eventos/" + evento_id);
    });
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

module.exports = {
    addCliente,
    deleteCliente,
    togglePago,
    updateDeuda,
    dividirGastos
};
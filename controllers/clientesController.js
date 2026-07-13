const Clientes = require("../models/clientesModel");

// 🔹 ver clientes
function getClientes(req, res) {

    Clientes.getClientes((err, clientes) => {
        if (err) {
            return res.status(500).send("Error al obtener clientes");
        }

        res.render("index", { clientes });
    });
}


// 🔹 agregar cliente
function addCliente(req, res) {

    const { nombre, deuda, pago } = req.body;
    const evento_id = req.params.id || req.body.evento_id;

    if (!nombre || !evento_id) {
        return res.status(400).send("Faltan datos");
    }

    Clientes.addCliente(nombre, deuda, pago, evento_id, (err) => {
        if (err) {
            return res.status(500).send("Error al agregar cliente");
        }

        res.redirect("/eventos/" + evento_id);
    });
}


// 🔹 borrar cliente
function deleteCliente(req, res) {

    const { id } = req.body;

    Clientes.deleteCliente(id, (err) => {
        if (err) {
            return res.status(500).send("Error al borrar cliente");
        }

        res.redirect("/clientes");
    });
}


// 🔹 cambiar pago (toggle)
function togglePago(req, res) {

    const { id, pago } = req.body;

    const nuevoEstado = pago == 1 ? 0 : 1;

    Clientes.updatePago(id, nuevoEstado, (err) => {
        if (err) {
            return res.status(500).send("Error al actualizar pago");
        }

        res.redirect("/clientes");
    });
}


// 🔹 actualizar deuda
function updateDeuda(req, res) {

    const { id, deuda } = req.body;

    Clientes.updateDeuda(id, deuda, (err) => {
        if (err) {
            return res.status(500).send("Error al actualizar deuda");
        }

        res.redirect("/clientes");
    });
}

function dividirGastos(req, res) {

    const monto = Number(req.body.monto);

    Clientes.getClientes((err, clientes) => {

        if (err) {
            return res.status(500).send("Error");
        }

        
       // Solo los que no pagaron
const participantes = clientes.filter(c =>
    c.pago === 0 || c.pago === "0" || !c.pago
);

const cantidad = participantes.length;

if (cantidad === 0) {
    return res.redirect("/clientes");
}

const division = monto / cantidad;

let pendientes = clientes.length;

clientes.forEach((c) => {

    let deudaNueva = 0;

    if (
        c.pago === 0 ||
        c.pago === "0" ||
        !c.pago
    ) {
        deudaNueva = division;
    }

    console.log("Actualizando:", c.nombre, deudaNueva);

    Clientes.updateDeuda(c.id, deudaNueva, (err) => {

        if (err) {
            console.log(err);
        }

        pendientes--;

        if (pendientes === 0) {
            console.log("Todas las deudas actualizadas");
            res.redirect("/clientes");
        }
    }) 
    });

});
}
    


function getEvento(req, res) {

    const id = req.params.id;

    Eventos.getEvento(id, (err, evento) => {

        if (err) return res.status(500).send("Error");

        Clientes.getByEvento(id, (err, clientes) => {

            if (err) return res.status(500).send("Error");

            res.render("evento", {
                evento,
                clientes
            });
        });
    });
}

module.exports = {
    getClientes,
    addCliente,
    deleteCliente,
    togglePago,
    updateDeuda,
    dividirGastos,
    getEvento
   
};



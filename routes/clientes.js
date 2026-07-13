const express = require("express");
const router = express.Router();

const clientesController = require("../controllers/clientesController");

// 🔹 ver clientes
router.get("/clientes", clientesController.getClientes);

// 🔹 agregar cliente
router.post("/clientes", clientesController.addCliente);

// 🔹 borrar cliente
router.post("/clientes/delete", clientesController.deleteCliente);

// 🔹 cambiar pago
router.post("/clientes/pago", clientesController.togglePago);

// 🔹 actualizar deuda

router.post("/clientes/deuda", clientesController.updateDeuda);

router.post("/clientes/dividir", clientesController.dividirGastos);

router.post("/eventos/:id/clientes", clientesController.addCliente);





module.exports = router;
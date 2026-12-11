const express = require("express");
const router = express.Router();
const clientesController = require("../controllers/clientesController");
const upload = require("../middlewares/upload");
const { requireAuth } = require("../middlewares/auth");
const { cargarEvento, soloCreador, requiereParticipacion } = require("../middlewares/eventAccess");

router.get("/eventos/:id/comprobantes/:clienteId", requireAuth, cargarEvento, clientesController.verComprobante);
router.post("/eventos/:id/clientes", requireAuth, cargarEvento, soloCreador, clientesController.addCliente);
router.post("/eventos/:id/clientes/delete", requireAuth, cargarEvento, soloCreador, clientesController.deleteCliente);
router.post("/eventos/:id/clientes/pago", requireAuth, cargarEvento, soloCreador, clientesController.togglePago);
router.post("/eventos/:id/clientes/dividir", requireAuth, cargarEvento, soloCreador, clientesController.dividirGastos);
router.post("/eventos/:id/clientes/comprobante", requireAuth, cargarEvento, requiereParticipacion, upload.single("comprobante"), clientesController.subirComprobante);

module.exports = router;

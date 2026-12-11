const express = require("express");
const router = express.Router();
const clientesController = require("../controllers/clientesController");
const upload = require("../middlewares/upload");
const { requireAuth } = require("../middlewares/auth");
const { cargarEvento, soloCreador, requiereParticipacion } = require("../middlewares/eventAccess");

router.use(requireAuth);

router.get("/eventos/:id/comprobantes/:clienteId", cargarEvento, clientesController.verComprobante);
router.post("/eventos/:id/clientes", cargarEvento, soloCreador, clientesController.addCliente);
router.post("/eventos/:id/clientes/delete", cargarEvento, soloCreador, clientesController.deleteCliente);
router.post("/eventos/:id/clientes/pago", cargarEvento, soloCreador, clientesController.togglePago);
router.post("/eventos/:id/clientes/dividir", cargarEvento, soloCreador, clientesController.dividirGastos);
router.post("/eventos/:id/clientes/comprobante", cargarEvento, requiereParticipacion, upload.single("comprobante"), clientesController.subirComprobante);

module.exports = router;

const express = require("express");
const router = express.Router();
const clientesController = require("../controllers/clientesController");
const upload = require("../middlewares/upload");


router.post("/eventos/:id/clientes", clientesController.addCliente);
router.post("/eventos/:id/clientes/delete", clientesController.deleteCliente);
router.post("/eventos/:id/clientes/pago", clientesController.togglePago);
router.post("/eventos/:id/clientes/deuda", clientesController.updateDeuda);
router.post("/eventos/:id/clientes/dividir", clientesController.dividirGastos);
router.post("/eventos/:id/clientes/comprobante",upload.single("comprobante"),clientesController.subirComprobante);

module.exports = router;
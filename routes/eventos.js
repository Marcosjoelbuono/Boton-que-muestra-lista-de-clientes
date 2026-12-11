const express = require("express");
const router = express.Router();

const eventosController = require("../controllers/eventosController");
const { requireAuth } = require("../middlewares/auth");
const { cargarEvento } = require("../middlewares/eventAccess");

router.use(requireAuth);

// ver eventos
router.get("/eventos", eventosController.getEventos);

// crear evento
router.post("/eventos", eventosController.createEvento);

// entrar a evento
router.get("/eventos/:id", cargarEvento, eventosController.getEvento);

router.post("/eventos/:id/delete", cargarEvento, eventosController.deleteEvento);

router.get("/historial", eventosController.verHistorial);

module.exports = router;

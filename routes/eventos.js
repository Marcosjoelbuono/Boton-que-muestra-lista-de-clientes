const express = require("express");
const router = express.Router();

const eventosController = require("../controllers/eventosController");
const { requireAuth } = require("../middlewares/auth");
const { cargarEvento } = require("../middlewares/eventAccess");

// ver eventos
router.get("/eventos", requireAuth, eventosController.getEventos);

// crear evento
router.post("/eventos", requireAuth, eventosController.createEvento);

// entrar a evento
router.get("/eventos/:id", requireAuth, cargarEvento, eventosController.getEvento);

router.post("/eventos/:id/delete", requireAuth, cargarEvento, eventosController.deleteEvento);

router.get("/historial", requireAuth, eventosController.verHistorial);

module.exports = router;

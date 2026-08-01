const express = require("express");
const router = express.Router();

const eventosController = require("../controllers/eventosController");

// ver eventos
router.get("/eventos", eventosController.getEventos);

// crear evento
router.post("/eventos", eventosController.createEvento);

// entrar a evento
router.get("/eventos/:id", eventosController.getEvento);

router.post("/eventos/:id/delete", eventosController.deleteEvento);

router.get("/historial", eventosController.verHistorial);

module.exports = router;

const express = require("express");
const router = express.Router();
const notificacionesController = require("../controllers/notificacionesController");

router.get("/notificaciones", notificacionesController.verNotificaciones);

router.get("/notificaciones/no-leidas", notificacionesController.contarNoLeidas);
module.exports = router;
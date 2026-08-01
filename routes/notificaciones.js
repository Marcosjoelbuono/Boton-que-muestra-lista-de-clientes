const express = require("express");
const router = express.Router();
const notificacionesController = require("../controllers/notificacionesController");

router.get("/notificaciones", notificacionesController.verNotificaciones);

module.exports = router;
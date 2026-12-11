const express = require("express");
const router = express.Router();
const notificacionesController = require("../controllers/notificacionesController");
const { requireAuth } = require("../middlewares/auth");

router.get("/notificaciones", requireAuth, notificacionesController.verNotificaciones);

router.get("/notificaciones/no-leidas", requireAuth, notificacionesController.contarNoLeidas);
module.exports = router;

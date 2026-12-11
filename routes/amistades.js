const express = require("express");
const router = express.Router();

const amistadesController = require("../controllers/amistadesController");
const { requireAuth } = require("../middlewares/auth");

router.get("/amistades", requireAuth, amistadesController.panelAmistad);
router.post("/amistades/solicitar", requireAuth, amistadesController.enviarSolicitud);
router.post("/amistades/responder", requireAuth, amistadesController.responderSolicitud);
router.post("/amistades/eliminar", requireAuth, amistadesController.eliminarAmigo);

router.post("/amistades/username", requireAuth, amistadesController.cambiarUsername);
module.exports = router;

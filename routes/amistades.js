const express = require("express");
const router = express.Router();

const amistadesController = require("../controllers/amistadesController");

router.get("/amistades", amistadesController.panelAmistad);
router.post("/amistades/solicitar", amistadesController.enviarSolicitud);
router.post("/amistades/responder", amistadesController.responderSolicitud);
router.post("/amistades/eliminar", amistadesController.eliminarAmigo);

router.post("/amistades/username", amistadesController.cambiarUsername);
module.exports = router;
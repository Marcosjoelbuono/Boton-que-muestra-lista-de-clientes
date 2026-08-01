const express = require("express");
const router = express.Router();
const usuariosController = require("../controllers/usuariosController");
const cuentaController = require("../controllers/cuentaController");
router.get("/login", usuariosController.loginPage);

router.get("/register", usuariosController.registerPage);

router.post("/register", usuariosController.register);

router.post("/login", usuariosController.login);

router.get("/logout", usuariosController.logout);

router.get("/verificar/:token", usuariosController.verificarCuenta);

router.get("/eliminar-cuenta", cuentaController.mostrarEliminarCuenta);

router.post("/eliminar-cuenta", cuentaController.eliminarCuenta);

router.post("/reenviar-verificacion", usuariosController.reenviarVerificacion);

router.get("/olvide-password", usuariosController.olvidePasswordPage);

router.post("/olvide-password", usuariosController.olvidePassword);

router.get("/resetear/:token", usuariosController.resetPasswordPage);

router.post("/resetear/:token", usuariosController.resetPassword);

module.exports = router;
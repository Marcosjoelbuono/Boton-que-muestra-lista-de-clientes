const express = require("express");
const router = express.Router();

const usuariosController = require("../controllers/usuariosController");

router.get("/login", usuariosController.loginPage);

router.get("/register", usuariosController.registerPage);

router.post("/register", usuariosController.register);

router.post("/login", usuariosController.login);

router.get("/logout", usuariosController.logout);

module.exports = router;
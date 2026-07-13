const Usuarios = require("../models/usuariosModel");

// Mostrar formulario de login
function loginPage(req, res) {
    res.render("login");
}

// Mostrar formulario de registro
function registerPage(req, res) {
    res.render("register");
}

// Registrar usuario
function register(req, res) {

    const { nombre, email, password } = req.body;

    Usuarios.crearUsuario(nombre, email, password, (err) => {

        if (err) {
            return res.send("Error al crear usuario");
        }

        res.redirect("/login");

    });

}

// Iniciar sesión
function login(req, res) {

    const { email, password } = req.body;

    Usuarios.buscarPorEmail(email, (err, usuario) => {

        if (err) {
            return res.send("Error");
        }

        if (!usuario) {
            return res.send("Usuario no existe");
        }

        if (usuario.password !== password) {
            return res.send("Contraseña incorrecta");
        }

        req.session.usuario = usuario;

        res.redirect("/eventos");

    });

}

// Cerrar sesión
function logout(req, res) {

    req.session.destroy(() => {
        res.redirect("/login");
    });

}

module.exports = {
    loginPage,
    registerPage,
    register,
    login,
    logout
};
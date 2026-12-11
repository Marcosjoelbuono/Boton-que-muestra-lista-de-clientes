const Usuarios = require("../models/usuariosModel");
const { enviarVerificacion, enviarResetPassword } = require("../utils/email");

function loginPage(req, res) {
    res.render("login", { mensaje: null });
}

function registerPage(req, res) {
    res.render("register");
}

function register(req, res) {
      const { nombre, username, email, password } = req.body;
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username || "")) {
    return res.status(400).render("register", { mensaje: "Usá de 3 a 20 letras, números o guion bajo para el usuario." });
  }

      Usuarios.crearUsuario(nombre, username, email, password, (err) => {
        if (err) {
            console.log("ERROR crearUsuario:", err);
            
              if (err.code === "23505") return res.status(409).render("register", { mensaje: "Ese nombre de usuario ya está ocupado." });
            return res.status(500).send("Error al crear usuario");
    }
        Usuarios.buscarPorEmail(email, (err, usuario) => {
            if (err || !usuario) {
                console.log("ERROR buscando usuario recién creado:", err);
                return res.redirect("/login");
            }

            Usuarios.guardarTokenVerificacion(usuario.id, (err, token) => {
                if (err) {
                    console.log("ERROR guardando token:", err);
                    return res.redirect("/login");
                }

                enviarVerificacion(email, token)
                    .then(() => console.log("Email de verificación enviado a:", email))
                    .catch((err) => console.log("ERROR enviando email:", err));

                res.render("login", {
                    mensaje: "Cuenta creada. Revisá tu email para activarla antes de entrar."
                });
            });
        });
    });
}

function verificarCuenta(req, res) {
    const { token } = req.params;

    Usuarios.verificarPorToken(token, (err, usuario) => {
        if (err) {
            console.log("ERROR verificarPorToken:", err);
            return res.send("Error al verificar la cuenta");
        }

        if (!usuario) {
            return res.render("login", { mensaje: "Ese link ya no es válido." });
        }

        res.render("login", { mensaje: "¡Cuenta verificada! Ya podés iniciar sesión." });
    });
}

function reenviarVerificacion(req, res) {
    const { email } = req.body;

    Usuarios.buscarPorEmail(email, (err, usuario) => {
        if (err) {
            console.log("ERROR buscarPorEmail en reenvío:", err);
            return res.render("login", { mensaje: "Error, intentá de nuevo." });
        }

        if (!usuario) {
            return res.render("login", { mensaje: "No existe una cuenta con ese email." });
        }

        if (usuario.verificado === 1) {
            return res.render("login", { mensaje: "Esa cuenta ya está verificada, podés iniciar sesión." });
        }

        Usuarios.guardarTokenVerificacion(usuario.id, (err, token) => {
            if (err) {
                console.log("ERROR guardando token en reenvío:", err);
                return res.render("login", { mensaje: "Error, intentá de nuevo." });
            }

            enviarVerificacion(email, token)
                .then(() => console.log("Email de verificación reenviado a:", email))
                .catch((err) => console.log("ERROR reenviando email:", err));

            res.render("login", { mensaje: "Te reenviamos el email de verificación. Revisá tu casilla." });
        });
    });
}

function login(req, res) {
    const { email, password } = req.body;

    Usuarios.buscarPorEmail(email, (err, usuario) => {
        if (err) return res.send("Error");
        if (!usuario) return res.render("login", { mensaje: "Usuario no existe" });
        Usuarios.validarPassword(password, usuario.password, (errorPassword, valido) => {
            if (errorPassword) return res.status(500).send("Error al validar la contraseña");
            if (!valido) return res.render("login", { mensaje: "Contraseña incorrecta" });

            if (usuario.verificado !== 1) {
                return res.render("login", { mensaje: "Todavía no verificaste tu email. Revisá tu casilla." });
            }

            delete usuario.password;
            req.session.regenerate((errorSesion) => {
                if (errorSesion) return res.status(500).send("Error al iniciar sesión");
                req.session.usuario = usuario;
                req.session.save((errorGuardado) => {
                    if (errorGuardado) return res.status(500).send("Error al iniciar sesión");
                    res.redirect("/eventos");
                });
            });
        });
    });
}

function logout(req, res) {
    req.session.destroy(() => {
        res.redirect("/login");
    });
}

function olvidePasswordPage(req, res) {
    res.render("olvide-password", { mensaje: null });
}

function olvidePassword(req, res) {
    const { email } = req.body;

    Usuarios.guardarTokenReset(email, (err, usuario, token) => {
        if (err) {
            console.log("ERROR guardarTokenReset:", err);
            return res.render("olvide-password", { mensaje: "Error, intentá de nuevo." });
        }

        if (usuario) {
            enviarResetPassword(email, token)
                .then(() => console.log("Email de reset enviado a:", email))
                .catch((err) => console.log("ERROR enviando reset:", err));
        }

        // Mismo mensaje exista o no la cuenta, por seguridad (no revelar qué emails están registrados)
        res.render("olvide-password", {
            mensaje: "Si ese email existe, te mandamos un link para restablecer tu contraseña."
        });
    });
}

function resetPasswordPage(req, res) {
    const { token } = req.params;
    res.render("resetear", { token, mensaje: null });
}

function resetPassword(req, res) {
    const { token } = req.params;
    const { password, password2 } = req.body;

    if (password !== password2) {
        return res.render("resetear", { token, mensaje: "Las contraseñas no coinciden." });
    }

    Usuarios.resetearPassword(token, password, (err, usuario) => {
        if (err) {
            console.log("ERROR resetearPassword:", err);
            return res.render("resetear", { token, mensaje: "Error, intentá de nuevo." });
        }

        if (!usuario) {
            return res.render("login", { mensaje: "Ese link ya no es válido o expiró." });
        }

        res.render("login", { mensaje: "Contraseña actualizada. Ya podés iniciar sesión." });
    });
}

module.exports = {
    loginPage,
    registerPage,
    register,
    verificarCuenta,
    reenviarVerificacion,
    login,
    logout,
    olvidePasswordPage,
    olvidePassword,
    resetPasswordPage,
    resetPassword
};

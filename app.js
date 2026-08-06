require("./database/db");
const dns = require("dns");
dns.setDefaultResultOrder("ipv4first");
const session = require("express-session");
const express = require("express");
const path = require("path");
const app = express();

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
    secret: "cuentasclaras123",
    resave: false,
    saveUninitialized: false
}));

// Archivos estáticos
app.use(express.static(path.join(__dirname, "public")));

// Motor de vistas
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Rutas
const clientesRoutes = require("./routes/clientes");
app.use(clientesRoutes);

const eventosRoutes = require("./routes/eventos");
app.use(eventosRoutes);

const usuariosRoutes = require("./routes/usuarios");
app.use(usuariosRoutes);

const amistadesRoutes = require("./routes/amistades");
app.use(amistadesRoutes);

const notificacionesRoutes = require("./routes/notificaciones");
app.use(notificacionesRoutes);

const { borrarEventosViejos } = require("./utils/limpieza");
// Corre una vez al arrancar el servidor...
borrarEventosViejos();
// ...y después cada 24 horas mientras el servidor esté prendido
setInterval(borrarEventosViejos, 24 * 60 * 60 * 1000);


// Página principal (opcional)
app.get("/", (req, res) => {
    res.redirect("/login");
});

// Puerto
const PORT = process.env.PORT || 3000;


app.listen(PORT, () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
const pool = require("./database/db");
const dns = require("dns");
dns.setDefaultResultOrder("ipv4first");
const crypto = require("crypto");
const session = require("express-session");
const express = require("express");
const path = require("path");
const app = express();

app.set("trust proxy", 1);

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
const isProduction = process.env.NODE_ENV !== "development";
const sessionSecret = process.env.SESSION_SECRET || (isProduction ? null : crypto.randomBytes(48).toString("hex"));
if (!sessionSecret) throw new Error("SESSION_SECRET debe configurarse en el entorno de producción");

app.use(session({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: isProduction,
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Archivos estáticos
app.use("/uploads/comprobantes", (req, res) => res.sendStatus(404));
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
// Página principal (opcional)
app.get("/", (req, res) => {
    res.redirect("/login");
});

// Puerto
const PORT = process.env.PORT || 3000;

pool.ready
    .then(() => {
        borrarEventosViejos();
        setInterval(borrarEventosViejos, 24 * 60 * 60 * 1000);
        app.listen(PORT, () => console.log(`Servidor iniciado en http://localhost:${PORT}`));
    })
    .catch((err) => {
        console.error("No se pudo iniciar la aplicación:", err);
        process.exitCode = 1;
    });

require("./database/db");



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

// Página principal (opcional)
app.get("/", (req, res) => {
    res.redirect("/login");
});

// Puerto
const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
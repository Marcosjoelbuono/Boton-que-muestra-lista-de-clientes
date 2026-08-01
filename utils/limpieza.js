const pool = require("../database/db");
const Notificaciones = require("../models/notificacionesModel");
const Eventos = require("../models/eventosModel");

function borrarEventosViejos() {
    console.log("Ejecutando limpieza de eventos viejos...");

    pool.query(
        "SELECT id FROM eventos WHERE creado_en < NOW() - INTERVAL '50 days'"
    )
        .then((result) => {
            const eventosViejos = result.rows;

            if (eventosViejos.length === 0) {
                console.log("No hay eventos viejos para borrar.");
                return;
            }

            console.log(`Encontrados ${eventosViejos.length} eventos para borrar.`);

            eventosViejos.forEach((evento) => {
                Notificaciones.eliminarPorEvento(evento.id, (err) => {
                    if (err) console.log("Error borrando notificaciones:", err);

                    Eventos.deleteEvento(evento.id, (err) => {
                        if (err) console.log("Error borrando evento viejo:", err);
                        else console.log("Evento borrado por antigüedad:", evento.id);
                    });
                });
            });
        })
        .catch((err) => console.log("Error en limpieza:", err));
}

module.exports = { borrarEventosViejos };
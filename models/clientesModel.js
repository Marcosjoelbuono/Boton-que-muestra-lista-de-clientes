const pool = require("../database/db");
const { importeGuardadoACentavos, repartirCentavos, centavosADecimal } = require("../utils/dinero");

// 🔹 Traer todos los clientes
function getClientes(callback) {
    pool.query("SELECT * FROM clientes")
        .then((result) => callback(null, result.rows))
        .catch((err) => callback(err));
}

// 🔹 Agregar cliente
function addCliente(nombre, deuda, pago, evento_id, usuario_id, callback) {
    pool.query(
        "INSERT INTO clientes (nombre, deuda, pago, evento_id, usuario_id) VALUES ($1, $2, $3, $4, $5) RETURNING id",
        [nombre, deuda, pago, evento_id, usuario_id]
    )
        .then((result) => callback(null, result.rows[0].id))
        .catch((err) => callback(err));
}

// 🔹 Borrar cliente
function deleteCliente(id, evento_id, callback) {
    pool.query("DELETE FROM clientes WHERE id = $1 AND evento_id = $2", [id, evento_id])
        .then(() => callback(null))
        .catch((err) => callback(err));
}

// 🔹 Actualizar pago
function togglePago(id, evento_id, callback) {
    pool.query(
        `UPDATE clientes SET pago = CASE WHEN COALESCE(pago, 0) = 1 THEN 0 ELSE 1 END
         WHERE id = $1 AND evento_id = $2 RETURNING pago`,
        [id, evento_id]
    )
        .then((result) => callback(null, result.rows[0]))
        .catch((err) => callback(err));
}

function repartirDeuda(evento_id, totalCentavos, callback) {
    (async () => {
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            const result = await client.query(
                `SELECT id, COALESCE(pago, 0) AS pago, COALESCE(deuda, 0)::numeric(12,2)::text AS deuda
                 FROM clientes WHERE evento_id = $1 ORDER BY id FOR UPDATE`,
                [evento_id]
            );
            const filas = result.rows;
            const pagados = filas.filter((fila) => Number(fila.pago) === 1);
            const pendientes = filas.filter((fila) => Number(fila.pago) !== 1);
            const totalPagadoCentavos = pagados.reduce(
                (suma, fila) => suma + importeGuardadoACentavos(fila.deuda),
                0
            );
            const restanteCentavos = totalCentavos - totalPagadoCentavos;

            if (!Number.isSafeInteger(totalPagadoCentavos) || restanteCentavos < 0) {
                const error = new Error("El total no puede ser menor que los importes ya pagados.");
                error.code = "TOTAL_BELOW_PAID";
                throw error;
            }
            if (pendientes.length === 0 && restanteCentavos > 0) {
                const error = new Error("No quedan participantes pendientes para repartir el saldo.");
                error.code = "NO_PENDING_PARTICIPANTS";
                throw error;
            }
            if (pendientes.length === 0) {
                await client.query("COMMIT");
                return 0;
            }

            const cuotas = repartirCentavos(restanteCentavos, pendientes.length);
            for (let index = 0; index < pendientes.length; index++) {
                const cuota = centavosADecimal(cuotas[index]);
                await client.query(
                    `UPDATE clientes SET deuda = $1
                     WHERE id = $2 AND evento_id = $3 AND COALESCE(pago, 0) <> 1`,
                    [cuota, pendientes[index].id, evento_id]
                );
            }
            await client.query("COMMIT");
            return pendientes.length;
        } catch (err) {
            await client.query("ROLLBACK").catch(() => {});
            throw err;
        } finally {
            client.release();
        }
    })()
        .then((cantidad) => callback(null, cantidad))
        .catch((err) => callback(err));
}

// 🔹 Traer clientes de un evento puntual
function getByEvento(evento_id, callback) {
    pool.query("SELECT * FROM clientes WHERE evento_id = $1", [evento_id])
        .then((result) => callback(null, result.rows))
        .catch((err) => callback(err));
}

function getMiParticipacion(evento_id, usuario_id, callback) {
    pool.query(
        "SELECT * FROM clientes WHERE evento_id = $1 AND usuario_id = $2",
        [evento_id, usuario_id]
    )
        .then((result) => callback(null, result.rows[0]))
        .catch((err) => callback(err));
}

function getByIdInEvent(id, evento_id, callback) {
    pool.query("SELECT * FROM clientes WHERE id = $1 AND evento_id = $2", [id, evento_id])
        .then((result) => callback(null, result.rows[0]))
        .catch((err) => callback(err));
}

function ocultarParaUsuario(evento_id, usuario_id, callback) {
    console.log("Intentando ocultar - evento_id:", evento_id, "usuario_id:", usuario_id);

    pool.query(
        "UPDATE clientes SET oculto = 1 WHERE evento_id = $1 AND usuario_id = $2",
        [evento_id, usuario_id]
    )
        .then((result) => {
            console.log("Filas afectadas:", result.rowCount);
            callback(null);
        })
        .catch((err) => callback(err));
}

function actualizarComprobante(id, rutaArchivo, callback) {
    pool.query("UPDATE clientes SET comprobante = $1 WHERE id = $2", [rutaArchivo, id])
        .then(() => callback(null))
        .catch((err) => callback(err));
}

function anonimizarParticipaciones(usuario_id, callback) {
    pool.query(
        "UPDATE clientes SET nombre = 'Usuario eliminado', usuario_id = NULL WHERE usuario_id = $1",
        [usuario_id]
    )
        .then(() => callback(null))
        .catch((err) => callback(err));
}

module.exports = {
    getClientes,
    addCliente,
    deleteCliente,
    togglePago,
    repartirDeuda,
    getByEvento,
    getMiParticipacion,
    getByIdInEvent,
    ocultarParaUsuario,
    actualizarComprobante,
    anonimizarParticipaciones
};

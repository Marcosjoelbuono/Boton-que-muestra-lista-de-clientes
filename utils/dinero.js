const MAX_CENTAVOS = 999999999999;

function parseImporteCentavos(valor) {
    const texto = String(valor ?? "").trim().replace(",", ".");
    if (!/^\d+(?:\.\d{1,2})?$/.test(texto)) return null;

    const [entero, decimales = ""] = texto.split(".");
    const centavos = Number(entero) * 100 + Number((decimales + "00").slice(0, 2));
    return Number.isSafeInteger(centavos) && centavos <= MAX_CENTAVOS ? centavos : null;
}

function importeGuardadoACentavos(valor) {
    const centavos = parseImporteCentavos(valor);
    if (centavos === null) throw new Error("Importe guardado inválido");
    return centavos;
}

function repartirCentavos(totalCentavos, cantidad) {
    if (!Number.isSafeInteger(totalCentavos) || totalCentavos < 0 || totalCentavos > MAX_CENTAVOS) {
        throw new RangeError("El total debe ser un importe válido no negativo.");
    }
    if (!Number.isSafeInteger(cantidad) || cantidad < 1) {
        throw new RangeError("La cantidad de participantes debe ser mayor a cero.");
    }

    const cuotaBase = Math.floor(totalCentavos / cantidad);
    const sobrante = totalCentavos % cantidad;
    return Array.from({ length: cantidad }, (_, index) => cuotaBase + (index < sobrante ? 1 : 0));
}

function centavosADecimal(centavos) {
    return `${Math.floor(centavos / 100)}.${String(centavos % 100).padStart(2, "0")}`;
}

module.exports = { parseImporteCentavos, importeGuardadoACentavos, repartirCentavos, centavosADecimal };

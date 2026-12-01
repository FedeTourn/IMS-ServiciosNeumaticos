const Client = require('../models/Client');
const AccountMovement = require('../models/AccountMovement');

const ISO_DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

class AccountMovementService {

    /**
     * Obtiene los movimientos de cuenta de un cliente (órdenes de reparación como débitos y pagos
     * como créditos), en orden cronológico ascendente, con la bandera `computa_saldo` de cada uno.
     * Ambas fechas son opcionales y el rango es inclusivo en los dos extremos.
     * @param {number} clientId - Identificador del cliente.
     * @param {Object} [filters] - Filtros de fecha.
     * @param {string} [filters.fecha_desde] - Inicio del rango (`YYYY-MM-DD`).
     * @param {string} [filters.fecha_hasta] - Fin del rango (`YYYY-MM-DD`), inclusive.
     * @returns {Promise<Array<Object>>} Movimientos normalizados (montos numéricos, `computa_saldo` booleano).
     * @throws {Error} Error con `statusCode` 400 si las fechas son inválidas o están invertidas,
     * o 404 si el cliente no existe.
     */
    static async getMovementsByClient(clientId, { fecha_desde, fecha_hasta } = {}) {
        const range = this.buildDateRange(fecha_desde, fecha_hasta);
        await this.assertClientExists(clientId);

        const rows = await AccountMovement.findByClientAndDateRange(clientId, range);

        return rows.map((row) => this.normalizeMovement(row));
    }

    /**
     * Valida las fechas del rango y las convierte al formato que espera el modelo. Como
     * `fecha_movimiento` puede traer hora (órdenes) o no (pagos), el extremo superior se pasa
     * como "menor que el día siguiente", para que `fecha_hasta` quede incluido completo.
     * @param {string} [fecha_desde] - Inicio del rango (`YYYY-MM-DD`).
     * @param {string} [fecha_hasta] - Fin del rango (`YYYY-MM-DD`), inclusive.
     * @returns {{fecha_desde: (string|null), fecha_hasta_exclusiva: (string|null)}} Rango para el modelo.
     * @throws {Error} Error con `statusCode` 400 si alguna fecha es inválida o `desde` es posterior a `hasta`.
     */
    static buildDateRange(fecha_desde, fecha_hasta) {
        if (fecha_desde) this.assertValidDate(fecha_desde, 'fecha_desde');
        if (fecha_hasta) this.assertValidDate(fecha_hasta, 'fecha_hasta');

        if (fecha_desde && fecha_hasta && fecha_desde > fecha_hasta) {
            throw this.buildError("La fecha 'fecha_desde' no puede ser posterior a 'fecha_hasta'.", 400);
        }

        return {
            fecha_desde: fecha_desde || null,
            fecha_hasta_exclusiva: fecha_hasta ? this.getNextDay(fecha_hasta) : null
        };
    }

    /**
     * Verifica que una fecha tenga formato `YYYY-MM-DD` y exista en el calendario
     * (rechaza por ejemplo `2026-13-40`).
     * @param {string} value - Fecha a validar.
     * @param {string} fieldName - Nombre del campo, para el mensaje de error.
     * @throws {Error} Error con `statusCode` 400 si la fecha es inválida.
     */
    static assertValidDate(value, fieldName) {
        // Un mes o día fuera de rango (2026-13-40) da una fecha inválida, y `toISOString` lanzaría
        // RangeError; uno que se desborda (2026-02-30) se corre al mes siguiente y no coincide al comparar
        const parsed = new Date(`${value}T00:00:00Z`);
        const isValid = ISO_DATE_FORMAT.test(value)
            && !Number.isNaN(parsed.getTime())
            && parsed.toISOString().slice(0, 10) === value;

        if (!isValid) {
            throw this.buildError(`El campo '${fieldName}' debe ser una fecha válida con formato YYYY-MM-DD.`, 400);
        }
    }

    /**
     * Calcula el día siguiente a una fecha ISO, resolviendo cambios de mes y de año.
     * @param {string} isoDate - Fecha en formato `YYYY-MM-DD`.
     * @returns {string} Día siguiente en formato `YYYY-MM-DD`.
     */
    static getNextDay(isoDate) {
        const next = new Date(`${isoDate}T00:00:00Z`);
        next.setUTCDate(next.getUTCDate() + 1);
        return next.toISOString().slice(0, 10);
    }

    /**
     * Valida que el cliente exista. Un cliente dado de baja sigue siendo consultable,
     * porque su historial contable no desaparece al desactivarlo.
     * @param {number} clientId - Identificador del cliente.
     * @throws {Error} Error con `statusCode` 404 si no existe.
     */
    static async assertClientExists(clientId) {
        const cliente = await Client.findById(clientId);
        if (!cliente) {
            throw this.buildError(`No se encontró un cliente registrado bajo el identificador #${clientId}.`, 404);
        }
    }

    /**
     * Normaliza una fila de la base: MySQL devuelve los decimales como texto y los booleanos
     * como 0/1, y deben llegar a las capas superiores como número y booleano.
     * @param {Object} row - Fila devuelta por el modelo.
     * @returns {Object} Movimiento con tipos consistentes.
     */
    static normalizeMovement(row) {
        return {
            ...row,
            monto: Number(row.monto),
            computa_saldo: Boolean(row.computa_saldo)
        };
    }

    /**
     * Crea un error de dominio con su código de estado HTTP.
     * @param {string} message - Mensaje del error.
     * @param {number} statusCode - Código de estado HTTP asociado.
     * @returns {Error} Error con `statusCode`.
     */
    static buildError(message, statusCode) {
        const error = new Error(message);
        error.statusCode = statusCode;
        return error;
    }
}

module.exports = AccountMovementService;

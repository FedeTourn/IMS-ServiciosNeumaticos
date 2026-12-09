const Client = require('../models/Client');
const Account = require('../models/Account');

// Regla contable (Req. 29): solo computan en el saldo las órdenes "Cerrada" y los pagos "Aceptado"
const ESTADOS_COMPUTABLES = {
    ORDEN: 'Cerrada',
    PAGO: 'Aceptado'
};

// Lista permitida de ordenamiento del listado general; cualquier otro valor cae al orden por defecto
const COLUMNAS_ORDEN = ['nombre', 'total_debitos', 'total_creditos', 'saldo'];
const SENTIDOS_ORDEN = ['ASC', 'DESC'];
const ORDEN_POR_DEFECTO = { sortBy: 'saldo', sortOrder: 'DESC' };

const ISO_DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Lógica de negocio de la cuenta corriente: resúmenes de saldo (Req. 29) y movimientos (Req. 33 y 34).
 */
class AccountService {

    /**
     * Obtiene el estado de cuenta de todos los clientes con algún movimiento firme (extensión del
     * Req. 29): los totales generales y el detalle por cliente, filtrado y ordenado según los
     * criterios. Los totales suman siempre a todos los clientes, sin importar la búsqueda.
     * @param {Object} criteria - Criterios de consulta provenientes del controlador.
     * @param {string|null} criteria.search - Texto a buscar en el nombre del cliente.
     * @param {string|null} criteria.sort_by - Columna de orden solicitada.
     * @param {string|null} criteria.sort_order - Sentido solicitado.
     * @returns {Promise<{totales: Object, clientes: Array<Object>}>} DTO del listado general.
     */
    static async getAllSummaries(criteria) {
        // Qué movimientos computan lo define la vista `MovimientoCuenta`
        const [totales, filas] = await Promise.all([
            Account.getTotals(),
            Account.findAllByClient(this.normalizeCriteria(criteria))
        ]);

        return {
            totales: this.buildAmountsDto(totales),
            clientes: filas.map((fila) => ({
                id_cliente: fila.id_cliente,
                nombre: fila.nombre,
                ...this.buildAmountsDto(fila)
            }))
        };
    }

    /**
     * Obtiene el resumen del estado de cuenta de un cliente: total de débitos confirmados
     * (órdenes de reparación cerradas), total de créditos confirmados (pagos aceptados) y
     * saldo firme actual. No trae el detalle de movimientos (eso corresponde al Req. 34).
     * @param {number} clientId - Identificador del cliente.
     * @returns {Promise<{cliente: {id_cliente: number, nombre: string}, total_debitos_confirmados: number,
     * total_creditos_confirmados: number, saldo_firme_actual: number}>} DTO del resumen.
     * @throws {Error} Error con `statusCode` 404 si el cliente no existe.
     */
    static async getSummary(clientId) {
        const cliente = await this.assertClientExists(clientId);

        const totales = await Account.getSummaryByClient(clientId, {
            estadoOrden: ESTADOS_COMPUTABLES.ORDEN,
            estadoPago: ESTADOS_COMPUTABLES.PAGO
        });

        return {
            cliente: { id_cliente: cliente.id_cliente, nombre: cliente.nombre },
            ...this.buildAmountsDto(totales)
        };
    }

    /**
     * Arma la consulta de movimientos de un cliente (Req. 34): el saldo firme anterior al período y
     * los movimientos del período en orden cronológico, cada uno con su saldo acumulado. Si faltan
     * fechas se usa el último mes.
     * @param {number} clientId - Identificador del cliente.
     * @param {Object} [filters] - Filtros de fecha.
     * @param {string|null} [filters.fecha_desde] - Inicio del período (`YYYY-MM-DD`).
     * @param {string|null} [filters.fecha_hasta] - Fin del período (`YYYY-MM-DD`), inclusive.
     * @returns {Promise<{cliente: Object, periodo: Object, saldo_anterior: number, movimientos: Array<Object>}>}
     * @throws {Error} Error con `statusCode` 400 si las fechas son inválidas o están invertidas,
     * o 404 si el cliente no existe.
     */
    static async getAccountStatement(clientId, filters = {}) {
        const periodo = this.completePeriod(filters);
        const range = this.buildDateRange(periodo.fecha_desde, periodo.fecha_hasta);
        const cliente = await this.assertClientExists(clientId);

        const [saldoAnterior, rows] = await Promise.all([
            Account.getFirmBalanceBefore(clientId, periodo.fecha_desde),
            Account.findByClientAndDateRange(clientId, range)
        ]);

        return {
            cliente: { id_cliente: cliente.id_cliente, nombre: cliente.nombre },
            periodo,
            saldo_anterior: saldoAnterior,
            movimientos: this.addRunningBalance(rows.map((row) => this.normalizeMovement(row)), saldoAnterior)
        };
    }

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

        const rows = await Account.findByClientAndDateRange(clientId, range);

        return rows.map((row) => this.normalizeMovement(row));
    }

    /**
     * Valida que el cliente exista. Un cliente dado de baja sigue siendo consultable,
     * porque su historial contable no desaparece al desactivarlo.
     * @param {number} clientId - Identificador del cliente.
     * @returns {Promise<Object>} Cliente encontrado.
     * @throws {Error} Error con `statusCode` 404 si no existe.
     */
    static async assertClientExists(clientId) {
        const cliente = await Client.findById(clientId);
        if (!cliente) {
            throw this.buildError(`No se encontró un cliente registrado bajo el identificador #${clientId}.`, 404);
        }
        return cliente;
    }

    /**
     * Traduce las sumas del modelo a los tres importes del contrato y calcula el saldo firme.
     * @param {{total_debitos: number, total_creditos: number}} totales - Sumas devueltas por el modelo.
     * @returns {{total_debitos_confirmados: number, total_creditos_confirmados: number, saldo_firme_actual: number}}
     */
    static buildAmountsDto({ total_debitos, total_creditos }) {
        return {
            total_debitos_confirmados: total_debitos,
            total_creditos_confirmados: total_creditos,
            // Redondeo a centavos para evitar residuos de punto flotante al restar decimales
            saldo_firme_actual: Math.round((total_debitos - total_creditos) * 100) / 100
        };
    }

    /**
     * Aplica la lista permitida y los valores por defecto a los criterios del listado general.
     * @param {Object} criteria - Criterios crudos (`search`, `sort_by`, `sort_order`).
     * @returns {{search: string|null, sortBy: string, sortOrder: string}} Criterios seguros para el modelo.
     */
    static normalizeCriteria({ search, sort_by, sort_order }) {
        const sortOrder = sort_order?.toUpperCase();

        return {
            search: search?.trim() || null,
            sortBy: COLUMNAS_ORDEN.includes(sort_by) ? sort_by : ORDEN_POR_DEFECTO.sortBy,
            sortOrder: SENTIDOS_ORDEN.includes(sortOrder) ? sortOrder : ORDEN_POR_DEFECTO.sortOrder
        };
    }

    /**
     * Completa el período consultado: sin `fecha_hasta` se usa hoy, y sin `fecha_desde` un mes
     * antes de `fecha_hasta`.
     * @param {{fecha_desde: (string|null), fecha_hasta: (string|null)}} filters - Fechas informadas.
     * @returns {{fecha_desde: string, fecha_hasta: string}} Período completo.
     * @throws {Error} Error con `statusCode` 400 si `fecha_hasta` es inválida.
     */
    static completePeriod({ fecha_desde, fecha_hasta }) {
        // Se valida antes de usarla, porque de ella puede derivarse `fecha_desde`
        if (fecha_hasta) this.assertValidDate(fecha_hasta, 'fecha_hasta');
        const hasta = fecha_hasta || this.getToday();

        return {
            fecha_desde: fecha_desde || this.getPreviousMonth(hasta),
            fecha_hasta: hasta
        };
    }

    /**
     * Agrega a cada movimiento el tipo de comprobante y el saldo acumulado. El saldo parte del
     * saldo anterior y solo avanza con los movimientos que computan.
     * @param {Array<Object>} movements - Movimientos normalizados, en orden cronológico.
     * @param {number} openingBalance - Saldo firme anterior al período.
     * @returns {Array<Object>} Movimientos con `tipo_comprobante` y `saldo_acumulado`.
     */
    static addRunningBalance(movements, openingBalance) {
        let balance = openingBalance;

        return movements.map((movement) => {
            if (movement.computa_saldo) {
                const signed = movement.tipo_movimiento === 'DEBITO' ? movement.monto : -movement.monto;
                // Redondeo a centavos para no arrastrar residuos de punto flotante
                balance = Math.round((balance + signed) * 100) / 100;
            }
            return {
                ...movement,
                tipo_comprobante: movement.id_orden_reparacion ? 'Orden' : 'Pago',
                saldo_acumulado: balance
            };
        });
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
     * Fecha local de hoy (no UTC, para no adelantar el día por la zona horaria).
     * @returns {string} Fecha en formato `YYYY-MM-DD`.
     */
    static getToday() {
        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${now.getFullYear()}-${month}-${day}`;
    }

    /**
     * Calcula la fecha un mes antes. Si ese día no existe en el mes anterior (por ejemplo 31 de
     * marzo), usa el último día de ese mes.
     * @param {string} isoDate - Fecha en formato `YYYY-MM-DD`.
     * @returns {string} Fecha en formato `YYYY-MM-DD`.
     */
    static getPreviousMonth(isoDate) {
        const date = new Date(`${isoDate}T00:00:00Z`);
        const day = date.getUTCDate();
        date.setUTCMonth(date.getUTCMonth() - 1);
        if (date.getUTCDate() !== day) date.setUTCDate(0);
        return date.toISOString().slice(0, 10);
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

module.exports = AccountService;

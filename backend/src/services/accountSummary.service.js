const Client = require('../models/Client');
const AccountSummary = require('../models/AccountSummary');

// Regla contable (Req. 29): solo computan en el saldo las órdenes "Cerrada" y los pagos "Aceptado"
const ESTADOS_COMPUTABLES = {
    ORDEN: 'Cerrada',
    PAGO: 'Aceptado'
};

// Lista permitida de ordenamiento del listado general; cualquier otro valor cae al orden por defecto
const COLUMNAS_ORDEN = ['nombre', 'total_debitos', 'total_creditos', 'saldo'];
const SENTIDOS_ORDEN = ['ASC', 'DESC'];
const ORDEN_POR_DEFECTO = { sortBy: 'saldo', sortOrder: 'DESC' };

class AccountSummaryService {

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
            AccountSummary.getTotals(),
            AccountSummary.findAllByClient(this.normalizeCriteria(criteria))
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
        const cliente = await this.findExistingClient(clientId);

        const totales = await AccountSummary.getSummaryByClient(clientId, {
            estadoOrden: ESTADOS_COMPUTABLES.ORDEN,
            estadoPago: ESTADOS_COMPUTABLES.PAGO
        });

        return this.buildSummaryDto(cliente, totales);
    }

    /**
     * Valida que el cliente exista. Un cliente dado de baja sigue siendo consultable,
     * porque su historial contable no desaparece al desactivarlo.
     * @param {number} clientId - Identificador del cliente.
     * @returns {Promise<Object>} Cliente encontrado.
     * @throws {Error} Error con `statusCode` 404 si no existe.
     */
    static async findExistingClient(clientId) {
        const cliente = await Client.findById(clientId);
        if (!cliente) {
            const error = new Error(`No se encontró un cliente registrado bajo el identificador #${clientId}.`);
            error.statusCode = 404;
            throw error;
        }
        return cliente;
    }

    /**
     * Arma el DTO de salida y calcula el saldo firme (débitos confirmados − créditos confirmados).
     * @param {Object} cliente - Cliente consultado.
     * @param {{total_debitos: number, total_creditos: number}} totales - Sumas devueltas por el modelo.
     * @returns {Object} DTO del resumen del estado de cuenta.
     */
    static buildSummaryDto(cliente, totales) {
        return {
            cliente: { id_cliente: cliente.id_cliente, nombre: cliente.nombre },
            ...this.buildAmountsDto(totales)
        };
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
}

module.exports = AccountSummaryService;

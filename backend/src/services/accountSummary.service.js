const Client = require('../models/Client');
const AccountSummary = require('../models/AccountSummary');

// Regla contable (Req. 29): solo computan en el saldo las órdenes "Cerrada" y los pagos "Aceptado"
const ESTADOS_COMPUTABLES = {
    ORDEN: 'Cerrada',
    PAGO: 'Aceptado'
};

class AccountSummaryService {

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
        const saldo = totales.total_debitos - totales.total_creditos;

        return {
            cliente: { id_cliente: cliente.id_cliente, nombre: cliente.nombre },
            total_debitos_confirmados: totales.total_debitos,
            total_creditos_confirmados: totales.total_creditos,
            // Redondeo a centavos para evitar residuos de punto flotante al restar decimales
            saldo_firme_actual: Math.round(saldo * 100) / 100
        };
    }
}

module.exports = AccountSummaryService;

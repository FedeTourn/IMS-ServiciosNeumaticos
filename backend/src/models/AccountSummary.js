const { pool: db } = require('../config/db.config');

/**
 * Calcula, para un cliente, las dos sumas del estado de cuenta: el importe total de sus
 * órdenes de reparación en el estado indicado y el monto total de sus pagos en el estado indicado.
 * Son dos agregaciones simples independientes (sin función de ventana ni orden cronológico).
 * Los estados se filtran por su descripción mediante join con `EstadoOrdenReparacion` y
 * `EstadoPago`; un cliente sin movimientos devuelve ambos totales en 0.
 * @param {number} clientId - Identificador del cliente.
 * @param {Object} estados - Estados que computan en el saldo.
 * @param {string} estados.estadoOrden - Descripción del estado de orden a sumar (ej. 'Cerrada').
 * @param {string} estados.estadoPago - Descripción del estado de pago a sumar (ej. 'Aceptado').
 * @returns {Promise<{total_debitos: number, total_creditos: number}>} Totales numéricos
 * (suma de `OrdenReparacion.importe_total` y de `Pago.monto`).
 */
exports.getSummaryByClient = async (clientId, { estadoOrden, estadoPago }) => {
    try {
        const [total_debitos, total_creditos] = await Promise.all([
            sumOrderAmounts(clientId, estadoOrden),
            sumPaymentAmounts(clientId, estadoPago)
        ]);
        return { total_debitos, total_creditos };
    } catch (error) {
        console.error('Error calculando el resumen del estado de cuenta:', error);
        throw error;
    }
};

/**
 * Suma el importe de las órdenes de reparación de un cliente en un estado dado.
 * @param {number} clientId - Identificador del cliente.
 * @param {string} estadoOrden - Descripción del estado de la orden.
 * @returns {Promise<number>} Suma numérica; 0 si no hay órdenes.
 */
const sumOrderAmounts = async (clientId, estadoOrden) => {
    const query = `
        SELECT COALESCE(SUM(o.importe_total), 0) AS total
        FROM OrdenReparacion o
        JOIN EstadoOrdenReparacion e ON o.id_estado_orden = e.id_estado_orden
        WHERE o.id_cliente = ? AND e.nombre = ?
    `;
    const [rows] = await db.query(query, [clientId, estadoOrden]);
    return Number(rows[0].total);
};

/**
 * Suma el monto de los pagos de un cliente en un estado dado.
 * @param {number} clientId - Identificador del cliente.
 * @param {string} estadoPago - Descripción del estado del pago.
 * @returns {Promise<number>} Suma numérica; 0 si no hay pagos.
 */
const sumPaymentAmounts = async (clientId, estadoPago) => {
    const query = `
        SELECT COALESCE(SUM(p.monto), 0) AS total
        FROM Pago p
        JOIN EstadoPago e ON p.id_estado_pago = e.id_estado_pago
        WHERE p.id_cliente = ? AND e.nombre = ?
    `;
    const [rows] = await db.query(query, [clientId, estadoPago]);
    return Number(rows[0].total);
};

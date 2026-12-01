const { pool: db } = require('../config/db.config');

/**
 * Consulta los movimientos de cuenta de un cliente sobre la vista `MovimientoCuenta`, en orden
 * cronológico ascendente (con desempate determinista por tipo e identificador del comprobante).
 * Filtra primero por `id_cliente`, para que MySQL baje el predicado a cada subconsulta indexada de
 * la vista. Agrega `detalle` solo para los pagos: banco y número de comprobante si el medio es
 * diferido (cheque), o el nombre del medio en los demás casos; las órdenes lo devuelven en `null`.
 * `fecha_movimiento` se devuelve como texto `YYYY-MM-DD` para evitar corrimientos por zona horaria.
 * @param {number} clientId - Identificador del cliente.
 * @param {Object} [dateRange] - Límites del rango; cada uno es opcional.
 * @param {string|null} [dateRange.fecha_desde] - Límite inferior inclusivo (`YYYY-MM-DD`).
 * @param {string|null} [dateRange.fecha_hasta_exclusiva] - Límite superior exclusivo (`YYYY-MM-DD`),
 * normalmente el día siguiente a `fecha_hasta`.
 * @returns {Promise<Array<Object>>} Filas con `id_movimiento_origen`, `tipo_movimiento`, `monto`,
 * `fecha_movimiento`, `id_orden_reparacion`, `id_pago`, `estado`, `computa_saldo` y `detalle`.
 */
exports.findByClientAndDateRange = async (clientId, { fecha_desde = null, fecha_hasta_exclusiva = null } = {}) => {
    const conditions = ['m.id_cliente = ?'];
    const params = [clientId];

    if (fecha_desde) {
        conditions.push('m.fecha_movimiento >= ?');
        params.push(fecha_desde);
    }
    if (fecha_hasta_exclusiva) {
        conditions.push('m.fecha_movimiento < ?');
        params.push(fecha_hasta_exclusiva);
    }

    const query = `
        SELECT
            m.id_movimiento_origen,
            m.tipo_movimiento,
            m.monto,
            DATE_FORMAT(m.fecha_movimiento, '%Y-%m-%d') AS fecha_movimiento,
            m.id_orden_reparacion,
            m.id_pago,
            m.estado,
            m.computa_saldo,
            CASE
                WHEN m.id_pago IS NULL THEN NULL
                WHEN mp.es_diferido = 1 THEN CONCAT_WS(' N° ', b.nombre, p.numero_comprobante)
                ELSE mp.nombre
            END AS detalle
        FROM MovimientoCuenta m
        LEFT JOIN Pago p ON p.id_pago = m.id_pago
        LEFT JOIN MedioPago mp ON mp.id_medio_pago = p.id_medio_pago
        LEFT JOIN Banco b ON b.id_banco = p.id_banco
        WHERE ${conditions.join(' AND ')}
        ORDER BY m.fecha_movimiento ASC, m.tipo_movimiento ASC, COALESCE(m.id_orden_reparacion, m.id_pago) ASC
    `;

    try {
        const [rows] = await db.query(query, params);
        return rows;
    } catch (error) {
        console.error('Error consultando los movimientos de cuenta:', error);
        throw error;
    }
};

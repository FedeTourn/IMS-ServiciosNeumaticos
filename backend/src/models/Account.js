const { pool: db } = require('../config/db.config');

// Traduce el concepto de orden de la API a la columna del listado por cliente
const SORT_COLUMN_MAP = {
    nombre: 'c.nombre',
    total_debitos: 'total_debitos',
    total_creditos: 'total_creditos',
    saldo: 'saldo'
};

// En las consultas sobre `MovimientoCuenta`, débitos y créditos se distinguen por el identificador
// de origen y no por el texto `tipo_movimiento`: la collation de la vista difiere de la de la
// conexión y comparar ese texto falla.

/**
 * Calcula las sumas del estado de cuenta de todos los clientes juntos, sobre los movimientos que
 * la vista `MovimientoCuenta` marca con `computa_saldo`.
 * @returns {Promise<{total_debitos: number, total_creditos: number}>} Totales numéricos; 0 si no hay movimientos.
 */
exports.getTotals = async () => {
    const query = `
        SELECT
            COALESCE(SUM(CASE WHEN m.id_orden_reparacion IS NOT NULL THEN m.monto ELSE 0 END), 0) AS total_debitos,
            COALESCE(SUM(CASE WHEN m.id_pago IS NOT NULL THEN m.monto ELSE 0 END), 0) AS total_creditos
        FROM MovimientoCuenta m
        WHERE m.computa_saldo = 1
    `;

    try {
        const [rows] = await db.query(query);
        return {
            total_debitos: Number(rows[0].total_debitos),
            total_creditos: Number(rows[0].total_creditos)
        };
    } catch (error) {
        console.error('Error calculando los totales de los estados de cuenta:', error);
        throw error;
    }
};

/**
 * Devuelve las sumas de cada cliente que tenga al menos un movimiento que computa saldo según la
 * vista `MovimientoCuenta`, incluidos los clientes inactivos. El nombre desempata el orden.
 * @param {Object} criteria - Criterios ya validados por el servicio.
 * @param {string|null} criteria.search - Coincidencia parcial sobre el nombre del cliente.
 * @param {'nombre'|'total_debitos'|'total_creditos'|'saldo'} criteria.sortBy - Concepto de orden.
 * @param {'ASC'|'DESC'} criteria.sortOrder - Sentido del orden.
 * @returns {Promise<Array<{id_cliente: number, nombre: string, total_debitos: number, total_creditos: number}>>}
 */
exports.findAllByClient = async ({ search, sortBy, sortOrder }) => {
    const searchClause = search ? 'AND c.nombre LIKE ?' : '';
    const params = search ? [`%${search}%`] : [];
    // Solo se interpolan valores del mapa y literales propios, nunca texto del usuario
    const sorter = SORT_COLUMN_MAP[sortBy] || SORT_COLUMN_MAP.saldo;
    const direction = sortOrder === 'ASC' ? 'ASC' : 'DESC';

    const query = `
        SELECT
            c.id_cliente,
            c.nombre,
            SUM(CASE WHEN m.id_orden_reparacion IS NOT NULL THEN m.monto ELSE 0 END) AS total_debitos,
            SUM(CASE WHEN m.id_pago IS NOT NULL THEN m.monto ELSE 0 END) AS total_creditos,
            SUM(CASE WHEN m.id_orden_reparacion IS NOT NULL THEN m.monto ELSE -m.monto END) AS saldo
        FROM MovimientoCuenta m
        INNER JOIN Cliente c ON c.id_cliente = m.id_cliente
        WHERE m.computa_saldo = 1 ${searchClause}
        GROUP BY c.id_cliente, c.nombre
        ORDER BY ${sorter} ${direction}, c.nombre ASC
    `;

    try {
        const [rows] = await db.query(query, params);
        return rows.map((row) => ({
            id_cliente: row.id_cliente,
            nombre: row.nombre,
            total_debitos: Number(row.total_debitos),
            total_creditos: Number(row.total_creditos)
        }));
    } catch (error) {
        console.error('Error consultando los estados de cuenta por cliente:', error);
        throw error;
    }
};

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

    return queryMovements(conditions, params);
};

/**
 * Calcula el saldo firme de un cliente anterior a una fecha: débitos menos créditos de los
 * movimientos que computan saldo y cuya `fecha_movimiento` es anterior (compartido con el Req. 30).
 * @param {number} clientId - Identificador del cliente.
 * @param {string} date - Límite exclusivo (`YYYY-MM-DD`).
 * @returns {Promise<number>} Saldo; 0 si no hay movimientos previos.
 */
exports.getFirmBalanceBefore = async (clientId, date) => {
    const query = `
        SELECT COALESCE(SUM(CASE WHEN m.id_orden_reparacion IS NOT NULL THEN m.monto ELSE -m.monto END), 0) AS saldo
        FROM MovimientoCuenta m
        WHERE m.id_cliente = ? AND m.computa_saldo = 1 AND m.fecha_movimiento < ?
    `;

    try {
        const [rows] = await db.query(query, [clientId, date]);
        return Number(rows[0].saldo);
    } catch (error) {
        console.error('Error calculando el saldo anterior del cliente:', error);
        throw error;
    }
};

/**
 * Consulta los movimientos de un cliente que no computan saldo y cuya `fecha_movimiento` es
 * anterior a una fecha, en orden cronológico ascendente (Req. 30.2). No filtra por estado:
 * cuáles se informan lo decide el servicio.
 * @param {number} clientId - Identificador del cliente.
 * @param {string} date - Límite exclusivo (`YYYY-MM-DD`).
 * @returns {Promise<Array<Object>>} Filas con las mismas columnas que `findByClientAndDateRange`.
 */
exports.findNonFirmBefore = async (clientId, date) =>
    queryMovements(['m.id_cliente = ?', 'm.computa_saldo = 0', 'm.fecha_movimiento < ?'], [clientId, date]);

/**
 * Lee movimientos de la vista `MovimientoCuenta` con su `detalle`, en orden cronológico ascendente.
 * @param {Array<string>} conditions - Condiciones SQL propias del modelo, que se unen con `AND`.
 * @param {Array<*>} params - Valores de las condiciones, en el mismo orden.
 * @returns {Promise<Array<Object>>} Filas de movimientos.
 */
const queryMovements = async (conditions, params) => {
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

import { apiGet } from './apiClient';

/**
 * Consulta el estado de cuenta de todos los clientes con algun movimiento firme, con los totales
 * generales. La busqueda filtra la lista de clientes, no los totales.
 * @param {Object} [filters] - Criterios opcionales.
 * @param {string} [filters.search] - Texto a buscar en el nombre del cliente.
 * @param {'nombre'|'total_debitos'|'total_creditos'|'saldo'} [filters.sort_by] - Columna de orden (por defecto `saldo`).
 * @param {'ASC'|'DESC'} [filters.sort_order] - Sentido del orden (por defecto `DESC`).
 * @returns {Promise<{totales: {total_debitos_confirmados: number, total_creditos_confirmados: number,
 * saldo_firme_actual: number}, clientes: Array<{id_cliente: number, nombre: string,
 * total_debitos_confirmados: number, total_creditos_confirmados: number, saldo_firme_actual: number}>}>}
 * Totales y detalle por cliente.
 * @throws {Error} Error con `statusCode` del backend.
 */
export const apiGetAccountsSummary = (filters = {}) => apiGet('/accounts/summary', { params: filters });

/**
 * Consulta el resumen del estado de cuenta de un cliente: totales confirmados y saldo firme.
 * Solo computan ordenes de reparacion "Cerrada" y pagos "Aceptado".
 * @param {number|string} clientId - Identificador del cliente.
 * @returns {Promise<{cliente: {id_cliente: number, nombre: string}, total_debitos_confirmados: number,
 * total_creditos_confirmados: number, saldo_firme_actual: number}>} Resumen del estado de cuenta.
 * @throws {Error} Error con `statusCode` (400 id invalido, 404 cliente inexistente).
 */
export const apiGetAccountSummary = (clientId) => apiGet(`/accounts/${clientId}/summary`);

/**
 * Consulta los movimientos de cuenta de un cliente en un rango de fechas, en orden cronológico,
 * con el saldo anterior al rango y el saldo acumulado de cada fila (Req. 34).
 * @param {number|string} clientId - Identificador del cliente.
 * @param {Object} [range] - Rango inclusivo; sin fechas, el backend usa el último mes.
 * @param {string} [range.fecha_desde] - Inicio (`YYYY-MM-DD`).
 * @param {string} [range.fecha_hasta] - Fin (`YYYY-MM-DD`).
 * @returns {Promise<{cliente: {id_cliente: number, nombre: string},
 * periodo: {fecha_desde: string, fecha_hasta: string}, saldo_anterior: number,
 * movimientos: Array<{id_movimiento_origen: string, tipo_comprobante: 'Orden'|'Pago',
 * id_orden_reparacion: (number|null), id_pago: (number|null), detalle: (string|null),
 * fecha_movimiento: string, estado: string, tipo_movimiento: 'DEBITO'|'CREDITO', monto: number,
 * computa_saldo: boolean, saldo_acumulado: number}>}>} Movimientos del período.
 * @throws {Error} Error con `statusCode` (400 fechas inválidas, 404 cliente inexistente).
 */
export const apiGetAccountMovements = (clientId, range = {}) =>
    apiGet(`/accounts/${clientId}/movements`, { params: range });

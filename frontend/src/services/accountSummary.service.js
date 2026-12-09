import { apiGet } from './apiClient';

// TEMPORAL: mientras el endpoint no exista, el servicio devuelve datos de ejemplo.
// Al implementar el backend del Req. 29, poner en false (o borrar el mock y esta constante).
const USE_MOCK = false;

/**
 * Consulta el resumen del estado de cuenta de un cliente: totales confirmados y saldo firme.
 * Solo computan ordenes de reparacion "Cerrada" y pagos "Aceptado".
 * @param {number|string} clientId - Identificador del cliente.
 * @returns {Promise<{cliente: {id_cliente: number, nombre: string}, total_debitos_confirmados: number,
 * total_creditos_confirmados: number, saldo_firme_actual: number}>} Resumen del estado de cuenta.
 * @throws {Error} Error con `statusCode` (400 id invalido, 404 cliente inexistente).
 */
export const apiGetAccountSummary = (clientId) =>
    USE_MOCK ? getMockSummary(clientId) : apiGet(`/accounts/${clientId}/summary`);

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
 * Datos de ejemplo con la misma forma que devolvera el endpoint, con una pequena demora
 * para poder ver el estado de carga.
 * @param {number|string} clientId - Identificador del cliente.
 * @returns {Promise<Object>} Resumen de ejemplo.
 */
const getMockSummary = (clientId) =>
    new Promise((resolve) => {
        setTimeout(() => resolve({
            cliente: { id_cliente: Number(clientId), nombre: 'Agroservicios del Litoral S.A.' },
            total_debitos_confirmados: 1480000,
            total_creditos_confirmados: 960000,
            saldo_firme_actual: 520000
        }), 600);
    });

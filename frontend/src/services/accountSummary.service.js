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

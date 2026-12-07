import { apiGet, apiPost, apiPut } from './apiClient';

/**
 * Registra una nueva orden de reparación.
 * @param {Object} orderData - Datos de la orden: `id_cliente`, `es_cerrada` e `items`
 * (`[{ id_producto, precio_final }]`).
 * @returns {Promise<{id_orden_reparacion: number, contabilidad_actualizada: boolean}>} Orden creada;
 * `contabilidad_actualizada` es true solo si la orden se cerró y su importe pasó a la cuenta corriente.
 * @throws {Error} Error con `statusCode` (400 datos inválidos, 404 cliente o válvula inexistente).
 */
export const apiCreateRepairOrder = (orderData) => apiPost('/repair-orders', orderData);

/**
 * Modifica una orden de reparación abierta (borrador), con la posibilidad de cerrarla.
 * @param {number|string} id - Identificador de la orden.
 * @param {Object} orderData - Datos actualizados: `es_cerrada`, `observaciones` e `items`.
 * @returns {Promise<{id_orden_reparacion: number, contabilidad_actualizada: boolean}>} Orden actualizada;
 * `contabilidad_actualizada` es true solo si en esta operación la orden se cerró.
 * @throws {Error} Error con `statusCode` (400 datos inválidos, 404 orden inexistente, 409 orden ya cerrada).
 */
export const apiUpdateRepairOrder = (id, orderData) => apiPut(`/repair-orders/${id}`, orderData);

/**
 * Recupera el listado de órdenes de reparación con filtros y ordenamiento.
 * @param {Object} [filters] - Criterios opcionales.
 * @param {string|number} [filters.id_orden_reparacion] - Búsqueda parcial por número de orden.
 * @param {number|string} [filters.id_cliente] - Filtrado exacto por cliente.
 * @param {string} [filters.estado] - Estado de la orden (ej. 'Borrador', 'Cerrada').
 * @param {string} [filters.sort_by] - Columna por la cual ordenar.
 * @param {string} [filters.sort_order] - Dirección del ordenamiento ('ASC' o 'DESC').
 * @returns {Promise<Array<Object>>} Órdenes de reparación.
 * @throws {Error} Error con `statusCode` del backend.
 */
export const apiGetRepairOrders = (filters = {}) => apiGet('/repair-orders', { params: filters });

/**
 * Obtiene el detalle de una orden de reparación (metadatos, cliente y válvulas).
 * @param {number|string} id - Identificador de la orden.
 * @returns {Promise<Object>} Detalle de la orden.
 * @throws {Error} Error con `statusCode` (400 id inválido, 404 orden inexistente).
 */
export const apiGetRepairOrderById = (id) => apiGet(`/repair-orders/${id}`);

/**
 * Obtiene las válvulas disponibles de un cliente con sus precios vigentes.
 * @param {number|string} clientId - Identificador del cliente.
 * @returns {Promise<Array<Object>>} Válvulas con su precio sugerido.
 * @throws {Error} Error con `statusCode` del backend.
 */
export const apiGetProductsByClient = (clientId) => apiGet(`/repair-orders/products-by-client/${clientId}`);

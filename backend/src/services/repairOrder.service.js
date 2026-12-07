const { pool: db } = require('../config/db.config');
const RepairOrder = require('../models/RepairOrder');
const Product = require('../models/Product');

// Identificadores de las tablas maestras `EstadoOrdenReparacion` y `EstadoProducto` (ver migracion_taller.sql).
// Se centralizan aquí para no repetir números fijos en la lógica de negocio.
const ESTADO_ORDEN = { BORRADOR: 1, CERRADA: 2 };
const NOMBRE_ESTADO_ORDEN_CERRADA = 'Cerrada';
const ESTADO_PRODUCTO = { REPARADO: 3 };

/**
 * Servicio encargado de la lógica de negocio de las Órdenes de Reparación.
 */
class RepairOrderService {
    
    /**
     * Orquesta la creación de una Orden de Reparación y la actualización atómica
     * de los productos vinculados.
     * @param {Object} dto - Data Transfer Object proveniente del controlador.
     * @returns {Promise<Object>} - Resultado de la operación.
     */
    static async createRepairOrder(dto) {

        // Validaciones iniciales (Reglas de negocio)
        if (!dto.items || dto.items.length === 0) {
            const error = new Error('No se puede registrar una Orden de reparación sin asociar al menos una válvula.');
            error.statusCode = 400;
            throw error;
        }

        // Definir estado lógico (Borrador o Cerrada) según el payload
        const id_estado_orden = dto.es_cerrada ? ESTADO_ORDEN.CERRADA : ESTADO_ORDEN.BORRADOR;
        const fecha_cierre = dto.es_cerrada ? new Date() : null;

        // Calcular el importe total sumando los precios finales enviados en el DTO
        const importe_total = dto.items.reduce((acc, item) => acc + Number(item.precio_final), 0);

        // 2. Solicitar conexión para la Transacción
        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            // Crear la Orden (Capa de Datos)
            const orderData = {
                id_cliente: dto.id_cliente,
                id_estado_orden: id_estado_orden,
                importe_total: importe_total,
                observaciones: dto.observaciones,
                fecha_cierre: fecha_cierre
            };
            
            // Pasamos 'connection' al modelo
            const newOrderId = await RepairOrder.create(orderData, connection);

            // Actualizar masivamente los Productos vinculados
            const updatePromises = dto.items.map(item => {
                // Si la orden se crea, la válvula pasa a "Reparado".
                const nuevo_estado = ESTADO_PRODUCTO.REPARADO;

                const updateData = {
                    id_orden_reparacion: newOrderId,
                    precio_final: item.precio_final,
                    nuevo_estado: nuevo_estado
                };

                // Delegamos la mutación al modelo Product, pasándole la misma 'connection'
                return Product.updateForRepairOrder(item.id_producto, updateData, connection);
            });

            await Promise.all(updatePromises);

            // Consolidar transacción
            await connection.commit();

            return RepairOrderService.buildSaveResult(newOrderId, dto.es_cerrada, 'Orden de reparación creada exitosamente');

        } catch (error) {
            // Ante cualquier fallo en el lote de ejecución, revertimos los cambios para evitar datos huérfanos
            await connection.rollback();

            // Log técnico interno para auditoría del servidor
            console.error(`[RepairOrderService Error] Transacción abortada de manera segura. Razón: ${error.message}`);
            
            // Propagación limpia del error hacia la capa de exposición (Controlador)
            throw error;

        } finally {

            // Liberar la conexión
            connection.release();
        }
    }

    /**
     * Orquesta la modificación de una Orden de Reparación existente: compara las válvulas
     * actualmente vinculadas contra las enviadas por el cliente para deducir qué desvincular
     * y qué actualizar, y persiste todo dentro de una única transacción atómica.
     * @param {number|string} id - Identificador de la orden a modificar.
     * @param {Object} dto - Data Transfer Object proveniente del controlador.
     * @returns {Promise<Object>} - Resultado de la operación.
     */
    static async updateRepairOrder(id, dto) {

        const currentOrder = await RepairOrder.findById(id);

        if (!currentOrder) {
            const error = new Error(`No se encontró ninguna orden de reparación asociada al identificador #${id}.`);
            error.statusCode = 404;
            throw error;
        }

        // Regla de negocio crítica: una orden Cerrada es inmutable (Fail-Fast)
        if (currentOrder.estado_orden_nombre === NOMBRE_ESTADO_ORDEN_CERRADA) {
            const error = new Error('No es posible modificar una Orden de Reparación que ya se encuentra Cerrada.');
            error.statusCode = 409;
            throw error;
        }

        if (!dto.items || dto.items.length === 0) {
            const error = new Error('No se puede actualizar una Orden de reparación sin asociar al menos una válvula.');
            error.statusCode = 400;
            throw error;
        }

        // Diff declarativo entre las válvulas ya vinculadas y las enviadas por el frontend
        const existingProductIds = currentOrder.productos.map(p => p.id_producto);
        const newProductIds = dto.items.map(item => item.id_producto);
        const idsToUnlink = existingProductIds.filter(pid => !newProductIds.includes(pid));

        const id_estado_orden = dto.es_cerrada ? ESTADO_ORDEN.CERRADA : ESTADO_ORDEN.BORRADOR;
        const fecha_cierre = dto.es_cerrada ? new Date() : null;
        const importe_total = dto.items.reduce((acc, item) => acc + Number(item.precio_final), 0);

        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            // Desvincular las válvulas que el usuario sacó de la orden, sin alterar su estado
            const unlinkPromises = idsToUnlink.map(id_producto =>
                Product.unlinkFromRepairOrder(id_producto, connection)
            );
            await Promise.all(unlinkPromises);

            // Vincular/actualizar precio y estado de las válvulas presentes en el payload
            const updatePromises = dto.items.map(item => {
                const updateData = {
                    id_orden_reparacion: id,
                    precio_final: item.precio_final,
                    nuevo_estado: ESTADO_PRODUCTO.REPARADO
                };
                return Product.updateForRepairOrder(item.id_producto, updateData, connection);
            });
            await Promise.all(updatePromises);

            // Actualizar los datos maestros de la orden
            const orderData = {
                importe_total: importe_total,
                observaciones: dto.observaciones !== undefined ? dto.observaciones : currentOrder.observaciones,
                id_estado_orden: id_estado_orden,
                fecha_cierre: fecha_cierre
            };
            await RepairOrder.update(id, orderData, connection);

            await connection.commit();

            return RepairOrderService.buildSaveResult(Number(id), dto.es_cerrada, 'Orden de reparación actualizada exitosamente');

        } catch (error) {
            await connection.rollback();
            console.error(`[RepairOrderService Error] Transacción de actualización abortada de manera segura. Razón: ${error.message}`);
            throw error;

        } finally {
            connection.release();
        }
    }

    /**
     * Recupera y procesa el historial de órdenes de reparación aplicando filtros y ordenamiento seguro.
     * Este método valida los parámetros de entrada provenientes de la capa de presentación
     * antes de delegar la ejecución a la capa de acceso a datos, garantizando la integridad
     * estructural y previniendo inyecciones o fallos por tipos de datos incorrectos.
     * @param {Object} filters - Criterios opcionales de búsqueda e inclusión.
     * @param {string|number|null} [filters.id_orden_reparacion] - Identificador parcial de la orden para búsqueda.
     * @param {number|null} [filters.id_cliente] - Identificador único de un cliente para filtrado directo.
     * @param {string|null} [filters.estado] - Estado de la orden (ej. 'Borrador', 'Cerrada', 'Entregada').
     * @param {string} [filters.sort_by='fecha_creacion'] - Concepto base para ordenar la grilla de datos.
     * @param {string} [filters.sort_order='DESC'] - Sentido del ordenamiento ('ASC' o 'DESC').
     * @returns {Promise<Array<Object>>} Retorna la lista de órdenes procesadas.
     * @throws {Error} Propaga excepciones lógicas o de base de datos capturadas.
     */
    static async getRepairOrders(filters = {}) {

        const {
            id_orden_reparacion = null,
            id_cliente = null,
            estado = null,
            sort_by = null,
            sort_order = 'DESC'
        } = filters;

        let sanitizedIdOrden = id_orden_reparacion;
        if (sanitizedIdOrden !== null && sanitizedIdOrden !== undefined && sanitizedIdOrden !== '') {
            sanitizedIdOrden = String(sanitizedIdOrden).trim().replace(/^0+/, '');
        }

        const allowedSortColumns = [
            'id_orden_reparacion', 
            'fecha_creacion', 
            'fecha_cierre', 
            'cliente', 
            'importe_total', 
            'estado'
        ];
        const allowedSortOrders = ['ASC', 'DESC'];
        
        // Validación de Lista Blanca (Whitelisting) para sanitizar el ordenamiento
        const validatedSortBy = allowedSortColumns.includes(sort_by) ? sort_by : 'fecha_creacion';
        // Se previene un posible error si sort_order viene como null o undefined evaluando con fallback
        const validatedSortOrder = allowedSortOrders.includes(sort_order?.toUpperCase()) ? sort_order.toUpperCase() : 'DESC';
        
        try {
            const queryCriteria = {
                id_orden_reparacion: sanitizedIdOrden,
                id_cliente,
                estado,
                sort_by: validatedSortBy,
                sort_order: validatedSortOrder
            };

            return await RepairOrder.findAll(queryCriteria);

        } catch (error) {
            console.error(`[RepairOrderService Error] Falla en subproceso getRepairOrders: ${error.message}`);
            // Propagación limpia hacia el controlador REST
            throw error;
        }
    }

    static async getProductPricesByClient(id_cliente) {
        const products = await Product.findProductPricesByClient(id_cliente);
        return products;
    }

    static async getRepairOrderById(id) {
        const rawOrder = await RepairOrder.findById(id);

        if (!rawOrder) {
            const error = new Error(`No se encontró ninguna orden de reparación asociada al identificador #${id}.`);
            error.statusCode = 404;
            throw error;
        }

        return {
            id_orden_reparacion: rawOrder.id_orden_reparacion,
            id_estado_orden: rawOrder.id_estado_orden,
            estado_nombre: rawOrder.estado_orden_nombre,
            fecha_cierre: rawOrder.fecha_cierre,
            importe_total: Number(rawOrder.importe_total),
            observaciones: rawOrder.observaciones,
            cliente: {
                id_cliente: rawOrder.id_cliente,
                nombre: rawOrder.cliente_nombre,
                cuit: rawOrder.cliente_cuit,
                direccion: rawOrder.cliente_direccion
            },
            productos: rawOrder.productos.map(p => ({
                id_producto: p.id_producto,
                id_modelo: p.id_modelo,
                modelo_nombre: p.modelo_nombre,
                tipo_nombre: p.tipo_nombre,
                estado_nombre: p.producto_estado_nombre,
                fecha_recepcion: p.fecha_recepcion,
                precio_final: Number(p.precio_final)
            }))
        };
    }
    


    /**
     * Arma el resultado de una operación de guardado (alta o modificación) de una orden.
     * Si la orden quedó "Cerrada", informa que su importe pasó a la cuenta corriente del cliente
     * (la vista `MovimientoCuenta` la computa sola, sin asientos adicionales); si es un borrador,
     * no hay afectación contable.
     * @param {number} idOrden - Identificador de la orden guardada.
     * @param {boolean} esCerrada - Indica si la operación dejó la orden en estado "Cerrada".
     * @param {string} mensajeBorrador - Mensaje a devolver cuando la orden no se cerró.
     * @returns {{message: string, data: {id_orden_reparacion: number, contabilidad_actualizada: boolean}}}
     */
    static buildSaveResult(idOrden, esCerrada, mensajeBorrador) {
        const contabilidad_actualizada = Boolean(esCerrada);
        return {
            message: contabilidad_actualizada
                ? 'Orden de reparación cerrada e incorporada al estado de cuenta con éxito'
                : mensajeBorrador,
            data: { id_orden_reparacion: idOrden, contabilidad_actualizada }
        };
    }
}

module.exports = RepairOrderService;
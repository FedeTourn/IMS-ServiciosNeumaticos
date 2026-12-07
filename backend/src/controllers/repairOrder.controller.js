const RepairOrderService = require('../services/repairOrder.service');

/**
 * Endpoint encargado de procesar y coordinar el alta de una Orden de reparacion y la modificacion de sus productos.
 * Responde `201` con `{ success, message, data: { id_orden_reparacion, contabilidad_actualizada } }`.
 * @param {Object} req - Objeto de petición Express.
 * @param {Object} res - Objeto de respuesta Express.
 */
exports.createRepairOrder = async (req, res) => {
    try {
        const { id_cliente, items } = req.body;

        // Validación de entrada (Input Validation)
        if (!id_cliente) {
            return sendBadRequest(res, "El campo 'id_cliente' es obligatorio.");
        }

        if (!items || !Array.isArray(items) || items.length === 0) {
            return sendBadRequest(res, "La orden debe contener al menos un producto (items).");
        }

        const result = await RepairOrderService.createRepairOrder(req.body);

        return res.status(201).json({ success: true, message: result.message, data: result.data });

    } catch (error) {
        return sendError(res, error, 'registrar la orden de reparación');
    }
};

/**
 * Maneja la petición HTTP para consultar el listado de órdenes de reparación.
 * Actúa como fachada entre el enrutador de Express y la capa de servicios.
 * Responde `200` con `{ success, data: [...] }`.
 * @param {Object} req - Objeto de petición de Express.
 * @param {Object} res - Objeto de respuesta de Express.
 */
exports.getRepairOrders = async (req, res) => {
    try {
        const {
            id_orden_reparacion,
            id_cliente,
            estado,
            sort_by,
            sort_order
        } = req.query;

        const filters = {
            id_orden_reparacion,
            id_cliente,
            estado,
            sort_by,
            sort_order
        };

        const repairOrders = await RepairOrderService.getRepairOrders(filters);

        return res.status(200).json({ success: true, data: repairOrders });

    } catch (error) {
        return sendError(res, error, 'consultar las órdenes de reparación');
    }
};

/**
 * Maneja la petición HTTP para consultar las válvulas disponibles de un cliente con sus precios vigentes.
 * Responde `200` con `{ success, data: [...] }`.
 * @param {Object} req - Objeto de petición de Express.
 * @param {Object} res - Objeto de respuesta de Express.
 */
exports.getProductPricesByClient = async (req, res) => {
    try {
        const result = await RepairOrderService.getProductPricesByClient(req.params.id_cliente);

        return res.status(200).json({ success: true, data: result });

    } catch (error) {
        return sendError(res, error, 'consultar los productos del cliente');
    }
};

/**
 * Endpoint encargado de procesar la modificación de una Orden de Reparación existente.
 * Valida la forma básica del payload y delega la orquestación de negocio al servicio.
 * Responde `200` con `{ success, message, data: { id_orden_reparacion, contabilidad_actualizada } }`.
 * @param {Object} req - Objeto de petición Express.
 * @param {Object} res - Objeto de respuesta Express.
 */
exports.updateRepairOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { items } = req.body;

        if (!id || isNaN(id)) {
            return sendBadRequest(res, "El identificador de la orden de reparación es inválido o no fue proporcionado.");
        }

        if (!items || !Array.isArray(items) || items.length === 0) {
            return sendBadRequest(res, "La orden debe contener al menos un producto (items).");
        }

        const result = await RepairOrderService.updateRepairOrder(id, req.body);

        return res.status(200).json({ success: true, message: result.message, data: result.data });

    } catch (error) {
        return sendError(res, error, 'actualizar la orden de reparación');
    }
};

/**
 * Maneja la petición HTTP para consultar el detalle de una orden de reparación específica.
 * Actúa como fachada entre el enrutador de Express y la capa de servicios.
 * Responde `200` con `{ success, data: {...} }`.
 * @param {Object} req - Objeto de petición de Express.
 * @param {Object} res - Objeto de respuesta de Express.
 */
exports.getRepairOrderById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(id)) {
            return sendBadRequest(res, "El identificador de la orden de reparación es inválido o no fue proporcionado.");
        }

        const repairOrder = await RepairOrderService.getRepairOrderById(id);

        return res.status(200).json({ success: true, data: repairOrder });

    } catch (error) {
        return sendError(res, error, 'consultar el detalle de la orden de reparación');
    }
};

/**
 * Responde un error de validación de forma con el sobre estándar `{ success: false, message }`.
 * @param {Object} res - Objeto de respuesta Express.
 * @param {string} message - Motivo del rechazo.
 * @returns {Object} La respuesta HTTP `400`.
 */
const sendBadRequest = (res, message) => res.status(400).json({ success: false, message });

/**
 * Mapea una excepción a su respuesta HTTP. Los errores de negocio traen `statusCode` y su mensaje
 * se expone tal cual; cualquier otro error se registra y se responde `500` con un mensaje genérico,
 * sin filtrar detalles internos al cliente.
 * @param {Object} res - Objeto de respuesta Express.
 * @param {Error} error - Excepción capturada.
 * @param {string} action - Acción que falló, en infinitivo, para el mensaje genérico (ej. "consultar las órdenes").
 * @returns {Object} La respuesta HTTP de error con `{ success: false, message }`.
 */
const sendError = (res, error, action) => {
    if (error.statusCode) {
        return res.status(error.statusCode).json({ success: false, message: error.message });
    }

    console.error(`[RepairOrderController Error] Falla al ${action}: ${error.message}`);
    return res.status(500).json({
        success: false,
        message: `Ocurrió un error interno en el servidor al ${action}.`
    });
};

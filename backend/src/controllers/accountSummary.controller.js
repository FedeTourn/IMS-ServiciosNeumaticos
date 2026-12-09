const AccountSummaryService = require('../services/accountSummary.service');

/**
 * Endpoint de consulta del estado de cuenta de todos los clientes (extensión del Req. 29).
 * Arma el objeto de criterios a partir del query string; la validación de los valores permitidos
 * y los valores por defecto son responsabilidad del servicio.
 * Responde `200` con `{ success, data: { totales, clientes } }`.
 * @param {Object} req - Objeto de petición Express (`req.query.search`, `sort_by`, `sort_order`).
 * @param {Object} res - Objeto de respuesta Express.
 */
exports.handleGetAllSummaries = async (req, res) => {
    try {
        const { search, sort_by, sort_order } = req.query;

        // `String` evita que un parámetro repetido en la URL llegue al servicio como arreglo
        const criteria = {
            search: search ? String(search) : null,
            sort_by: sort_by ? String(sort_by) : null,
            sort_order: sort_order ? String(sort_order) : null
        };

        const accounts = await AccountSummaryService.getAllSummaries(criteria);

        return res.status(200).json({ success: true, data: accounts });

    } catch (error) {
        return sendError(res, error);
    }
};

/**
 * Endpoint de consulta del resumen del estado de cuenta de un cliente (Req. 29).
 * Valida la forma del identificador y delega al servicio el cálculo de los totales confirmados
 * y la verificación de existencia del cliente.
 * @param {Object} req - Objeto de petición Express (`req.params.clientId`).
 * @param {Object} res - Objeto de respuesta Express.
 */
exports.handleGetSummary = async (req, res) => {
    try {
        const clientId = parseInt(req.params.clientId, 10);

        if (Number.isNaN(clientId) || clientId <= 0) {
            return res.status(400).json({
                success: false,
                message: "El identificador del cliente debe ser un número entero y positivo."
            });
        }

        const summary = await AccountSummaryService.getSummary(clientId);

        return res.status(200).json({
            success: true,
            data: summary
        });

    } catch (error) {
        return sendError(res, error);
    }
};

/**
 * Mapea una excepción a su respuesta HTTP. Los errores de negocio exponen su mensaje; ante un
 * error interno se registra el detalle y se responde con un mensaje genérico.
 * @param {Object} res - Objeto de respuesta Express.
 * @param {Error} error - Excepción capturada.
 * @returns {Object} La respuesta HTTP de error con `{ success: false, message }`.
 */
const sendError = (res, error) => {
    console.error(`[AccountSummaryController Error] Falla al consultar el estado de cuenta: ${error.message}`);

    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
        success: false,
        message: statusCode === 500
            ? 'Ocurrió un error interno en el servidor al consultar el estado de cuenta.'
            : error.message
    });
};

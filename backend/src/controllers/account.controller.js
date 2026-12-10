const AccountService = require('../services/account.service');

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

        const accounts = await AccountService.getAllSummaries({
            search: toQueryText(search),
            sort_by: toQueryText(sort_by),
            sort_order: toQueryText(sort_order)
        });

        return res.status(200).json({ success: true, data: accounts });

    } catch (error) {
        return sendError(res, error, 'consultar los estados de cuenta');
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
        const clientId = parseClientId(req.params.clientId);
        const summary = await AccountService.getSummary(clientId);

        return res.status(200).json({ success: true, data: summary });

    } catch (error) {
        return sendError(res, error, 'consultar el estado de cuenta');
    }
};

/**
 * Endpoint de consulta de los movimientos de cuenta de un cliente (Req. 34).
 * Valida la forma del identificador y delega al servicio las fechas, el período por defecto,
 * la existencia del cliente y el cálculo de saldos.
 * Responde `200` con `{ success, data: { cliente, periodo, saldo_anterior, movimientos } }`.
 * @param {Object} req - Objeto de petición Express (`params.clientId`, `query.fecha_desde`, `query.fecha_hasta`).
 * @param {Object} res - Objeto de respuesta Express.
 */
exports.handleGetAccountMovements = async (req, res) => {
    try {
        const clientId = parseClientId(req.params.clientId);
        const { fecha_desde, fecha_hasta } = req.query;

        const statement = await AccountService.getAccountStatement(clientId, {
            fecha_desde: toQueryText(fecha_desde),
            fecha_hasta: toQueryText(fecha_hasta)
        });

        return res.status(200).json({ success: true, data: statement });

    } catch (error) {
        return sendError(res, error, 'consultar los movimientos de cuenta');
    }
};

/**
 * Endpoint de generación de la liquidación de un cliente para un período (Req. 30).
 * Valida la forma del identificador y delega al servicio las fechas (ambas obligatorias), la
 * existencia del cliente y el cálculo de la liquidación.
 * Responde `200` con `{ success, data: { cliente, periodo, fecha_emision, saldo_inicial,
 * movimientos, total_debitos, total_creditos, saldo_final, movimientos_excluidos } }`.
 * @param {Object} req - Objeto de petición Express (`params.clientId`, `query.fecha_desde`, `query.fecha_hasta`).
 * @param {Object} res - Objeto de respuesta Express.
 */
exports.handleGetSettlement = async (req, res) => {
    try {
        const clientId = parseClientId(req.params.clientId);
        const { fecha_desde, fecha_hasta } = req.query;

        const settlement = await AccountService.getSettlement(
            clientId,
            toQueryText(fecha_desde),
            toQueryText(fecha_hasta)
        );

        return res.status(200).json({ success: true, data: settlement });

    } catch (error) {
        return sendError(res, error, 'generar la liquidación');
    }
};

/**
 * Convierte el identificador de cliente de la ruta a número.
 * @param {string} rawId - Valor recibido en la URL.
 * @returns {number} Identificador entero y positivo.
 * @throws {Error} Error con `statusCode` 400 si no es un entero positivo.
 */
const parseClientId = (rawId) => {
    const clientId = parseInt(rawId, 10);

    if (Number.isNaN(clientId) || clientId <= 0) {
        const error = new Error('El identificador del cliente debe ser un número entero y positivo.');
        error.statusCode = 400;
        throw error;
    }
    return clientId;
};

/**
 * Normaliza un parámetro del query string. `String` evita que un parámetro repetido en la URL
 * llegue al servicio como arreglo.
 * @param {*} value - Valor recibido.
 * @returns {string|null} Texto, o `null` si no se informó.
 */
const toQueryText = (value) => (value ? String(value) : null);

/**
 * Mapea una excepción a su respuesta HTTP. Los errores de negocio exponen su mensaje; ante un
 * error interno se registra el detalle y se responde con un mensaje genérico.
 * @param {Object} res - Objeto de respuesta Express.
 * @param {Error} error - Excepción capturada.
 * @param {string} action - Acción que falló, en infinitivo.
 * @returns {Object} La respuesta HTTP de error con `{ success: false, message }`.
 */
const sendError = (res, error, action) => {
    console.error(`[AccountController Error] Falla al ${action}: ${error.message}`);

    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
        success: false,
        message: statusCode === 500
            ? `Ocurrió un error interno en el servidor al ${action}.`
            : error.message
    });
};

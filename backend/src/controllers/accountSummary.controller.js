const AccountSummaryService = require('../services/accountSummary.service');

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
        console.error(`[AccountSummaryController Error] Falla al consultar el resumen del estado de cuenta: ${error.message}`);

        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({
            success: false,
            message: statusCode === 500
                ? 'Ocurrió un error interno en el servidor al consultar el estado de cuenta.'
                : error.message
        });
    }
};

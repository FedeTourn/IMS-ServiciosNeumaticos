const express = require('express');
const router = express.Router();
const accountController = require('../controllers/account.controller');

// GET /api/accounts/summary?search=&sort_by=&sort_order=
router.get('/summary', accountController.handleGetAllSummaries);

// GET /api/accounts/:clientId/summary
router.get('/:clientId/summary', accountController.handleGetSummary);

// GET /api/accounts/:clientId/movements?fecha_desde=&fecha_hasta=
router.get('/:clientId/movements', accountController.handleGetAccountMovements);

// GET /api/accounts/:clientId/settlement?fecha_desde=&fecha_hasta=
router.get('/:clientId/settlement', accountController.handleGetSettlement);

module.exports = router;

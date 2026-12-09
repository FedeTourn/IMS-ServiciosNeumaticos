const express = require('express');
const router = express.Router();
const accountSummaryController = require('../controllers/accountSummary.controller');

// GET /api/accounts/summary?search=&sort_by=&sort_order=
router.get('/summary', accountSummaryController.handleGetAllSummaries);

// GET /api/accounts/:clientId/summary
router.get('/:clientId/summary', accountSummaryController.handleGetSummary);

module.exports = router;

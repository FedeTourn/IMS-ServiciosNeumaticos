const express = require('express');
const router = express.Router();
const accountSummaryController = require('../controllers/accountSummary.controller');

// GET /api/accounts/:clientId/summary
router.get('/:clientId/summary', accountSummaryController.handleGetSummary);

module.exports = router;

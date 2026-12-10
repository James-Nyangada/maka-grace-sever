const express = require('express');
const { upsertLead, getLeads, deleteLead } = require('../controllers/quoteLeadController');
const requireAuth = require('../middleware/authMiddleware');

const router = express.Router();

// Public: the website saves quote progress here
router.post('/', upsertLead);

// Protected
router.use(requireAuth);
router.get('/', getLeads);
router.delete('/:id', deleteLead);

module.exports = router;

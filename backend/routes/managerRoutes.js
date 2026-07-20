const express = require('express');
const { getEmployees } = require('../controllers/evalController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply protect middleware
router.use(protect);

// GET /api/managers/employees
router.get('/employees', authorize('manager'), getEmployees);

module.exports = router;

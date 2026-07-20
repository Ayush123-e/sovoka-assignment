const express = require('express');
const { getMyPerformance } = require('../controllers/evalController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply protect middleware
router.use(protect);

// GET /api/employees/my-performance
router.get('/my-performance', authorize('employee'), getMyPerformance);

module.exports = router;

const express = require('express');
const {
  submitEvaluation,
  getEvaluations,
  getEvaluationById,
} = require('../controllers/evalController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply protect middleware to all evaluation routes
router.use(protect);

// Routes
router.post('/submit', authorize('manager'), submitEvaluation); // Only managers can submit evaluations
router.get('/', getEvaluations); // Employees see their own; managers see all or filtered
router.get('/:id', getEvaluationById); // Employees see their own; managers see any

module.exports = router;

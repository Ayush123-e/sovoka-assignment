const express = require('express');
const {
  getStudents,
  submitEvaluation,
  getMyScore,
  getEvaluations,
  getEvaluationById,
} = require('../controllers/evalController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply protect middleware to all routes
router.use(protect);

// 1. Specific routes (must be placed before parameterized /:id route)
router.get('/students', authorize('teacher'), getStudents);
router.post('/submit', authorize('teacher'), submitEvaluation);
router.get('/my-score', authorize('student'), getMyScore);

// 2. Generic and parameterized routes
router.get('/', getEvaluations);
router.get('/:id', getEvaluationById);

module.exports = router;

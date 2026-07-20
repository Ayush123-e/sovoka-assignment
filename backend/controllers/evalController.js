const Evaluation = require('../models/Evaluation');
const User = require('../models/User');

/**
 * @desc    Get all employees (Manager only)
 * @route   GET /api/managers/employees
 * @access  Private (Manager only)
 */
const getEmployees = async (req, res, next) => {
  try {
    const employees = await User.find({ role: 'employee' }).select('name email role createdAt');

    res.status(200).json({
      success: true,
      count: employees.length,
      data: employees,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit a new employee performance evaluation
 * @route   POST /api/evaluations/submit
 * @access  Private (Manager only)
 */
const submitEvaluation = async (req, res, next) => {
  try {
    const { employee_id, scores, feedback } = req.body;

    // Validate request body structure
    if (!employee_id || !scores || !feedback) {
      return res.status(400).json({
        success: false,
        error: 'Please provide employee_id, scores object, and feedback',
      });
    }

    const { technical, communication, punctuality } = scores;

    // Validate metrics exist
    if (technical === undefined || communication === undefined || punctuality === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all metrics: technical, communication, and punctuality',
      });
    }

    // Helper validation function for score ranges
    const isValidScore = (score) => {
      const num = Number(score);
      return typeof score !== 'object' && !isNaN(num) && num >= 0 && num <= 10;
    };

    // Robust backend score validation
    if (!isValidScore(technical) || !isValidScore(communication) || !isValidScore(punctuality)) {
      return res.status(400).json({
        success: false,
        error: 'Scores for each metric (technical, communication, punctuality) must be numbers between 0 and 10',
      });
    }

    // Verify employee exists and is an employee
    const employee = await User.findById(employee_id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found',
      });
    }

    if (employee.role !== 'employee') {
      return res.status(400).json({
        success: false,
        error: 'Evaluations can only be submitted for users with the role of "employee"',
      });
    }

    // Create evaluation (manager_id comes from JWT token req.user.id)
    // Note: total_score calculation is done automatically on backend (pre-save mongoose hook in models/Evaluation.js)
    const evaluation = await Evaluation.create({
      employee_id,
      manager_id: req.user.id,
      scores: {
        technical: Number(technical),
        communication: Number(communication),
        punctuality: Number(punctuality),
      },
      feedback,
    });

    // Populate employee and manager details for output
    const populatedEval = await Evaluation.findById(evaluation._id)
      .populate('employee_id', 'name email')
      .populate('manager_id', 'name email');

    res.status(201).json({
      success: true,
      data: populatedEval,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get evaluations for the logged-in employee (Employee only)
 * @route   GET /api/employees/my-performance
 * @access  Private (Employee only)
 */
const getMyPerformance = async (req, res, next) => {
  try {
    // req.user.id is extracted from the JWT token
    const evaluations = await Evaluation.find({ employee_id: req.user.id })
      .populate('manager_id', 'name email')
      .populate('employee_id', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: evaluations.length,
      data: evaluations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all evaluations
 * @route   GET /api/evaluations
 * @access  Private (Manager sees all or filtered by employee; Employee sees only their own)
 */
const getEvaluations = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'employee') {
      query.employee_id = req.user.id;
    } else if (req.user.role === 'manager') {
      if (req.query.employee_id) {
        query.employee_id = req.query.employee_id;
      }
    }

    const evaluations = await Evaluation.find(query)
      .populate('employee_id', 'name email')
      .populate('manager_id', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: evaluations.length,
      data: evaluations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single evaluation by ID
 * @route   GET /api/evaluations/:id
 * @access  Private (Manager can access any; Employee can only access their own)
 */
const getEvaluationById = async (req, res, next) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id)
      .populate('employee_id', 'name email')
      .populate('manager_id', 'name email');

    if (!evaluation) {
      return res.status(404).json({
        success: false,
        error: 'Evaluation not found',
      });
    }

    if (
      req.user.role === 'employee' &&
      evaluation.employee_id._id.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        error: 'Access denied: You can only view your own evaluations',
      });
    }

    res.status(200).json({
      success: true,
      data: evaluation,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEmployees,
  submitEvaluation,
  getMyPerformance,
  getEvaluations,
  getEvaluationById,
};

const Evaluation = require('../models/Evaluation');
const User = require('../models/User');

/**
 * @desc    Get all students (Teacher only)
 * @route   GET /api/evaluations/students
 * @access  Private (Teacher only)
 */
const getStudents = async (req, res, next) => {
  try {
    const students = await User.find({ role: 'student' }).select('name email role createdAt');

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit a new student evaluation
 * @route   POST /api/evaluations/submit
 * @access  Private (Teacher only)
 */
const submitEvaluation = async (req, res, next) => {
  try {
    const { student_id, scores, feedback } = req.body;

    // Validate request body structure
    if (!student_id || !scores || !feedback) {
      return res.status(400).json({
        success: false,
        error: 'Please provide student_id, scores object, and feedback',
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

    // Verify student exists and is a student
    const student = await User.findById(student_id);
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found',
      });
    }

    if (student.role !== 'student') {
      return res.status(400).json({
        success: false,
        error: 'Evaluations can only be submitted for users with the role of "student"',
      });
    }

    // Create evaluation (teacher_id comes from JWT token req.user.id)
    // Note: total_score calculation is done automatically on backend (pre-save mongoose hook in models/Evaluation.js)
    const evaluation = await Evaluation.create({
      student_id,
      teacher_id: req.user.id,
      scores: {
        technical: Number(technical),
        communication: Number(communication),
        punctuality: Number(punctuality),
      },
      feedback,
    });

    // Populate student and teacher details for output
    const populatedEval = await Evaluation.findById(evaluation._id)
      .populate('student_id', 'name email')
      .populate('teacher_id', 'name email');

    res.status(201).json({
      success: true,
      data: populatedEval,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get evaluations for the logged-in student (Student only)
 * @route   GET /api/evaluations/my-score
 * @access  Private (Student only)
 */
const getMyScore = async (req, res, next) => {
  try {
    // req.user.id is extracted from the JWT token
    const evaluations = await Evaluation.find({ student_id: req.user.id })
      .populate('teacher_id', 'name email')
      .populate('student_id', 'name email')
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
 * @access  Private (Teacher sees all or filtered by student; Student sees only their own)
 */
const getEvaluations = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'student') {
      query.student_id = req.user.id;
    } else if (req.user.role === 'teacher') {
      if (req.query.student_id) {
        query.student_id = req.query.student_id;
      }
    }

    const evaluations = await Evaluation.find(query)
      .populate('student_id', 'name email')
      .populate('teacher_id', 'name email')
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
 * @access  Private (Teacher can access any; Student can only access their own)
 */
const getEvaluationById = async (req, res, next) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id)
      .populate('student_id', 'name email')
      .populate('teacher_id', 'name email');

    if (!evaluation) {
      return res.status(404).json({
        success: false,
        error: 'Evaluation not found',
      });
    }

    if (
      req.user.role === 'student' &&
      evaluation.student_id._id.toString() !== req.user.id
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
  getStudents,
  submitEvaluation,
  getMyScore,
  getEvaluations,
  getEvaluationById,
};

const mongoose = require('mongoose');

const EvaluationSchema = new mongoose.Schema(
  {
    employee_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please associate an employee'],
    },
    manager_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please associate a manager'],
    },
    scores: {
      technical: {
        type: Number,
        required: [true, 'Please provide a technical score'],
        min: [0, 'Score cannot be less than 0'],
        max: [10, 'Score cannot exceed 10'],
      },
      communication: {
        type: Number,
        required: [true, 'Please provide a communication score'],
        min: [0, 'Score cannot be less than 0'],
        max: [10, 'Score cannot exceed 10'],
      },
      punctuality: {
        type: Number,
        required: [true, 'Please provide a punctuality score'],
        min: [0, 'Score cannot be less than 0'],
        max: [10, 'Score cannot exceed 10'],
      },
    },
    total_score: {
      type: Number,
      default: 0,
    },
    feedback: {
      type: String,
      required: [true, 'Please add evaluation feedback'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save middleware to automatically calculate total_score (average of scores)
EvaluationSchema.pre('save', function (next) {
  if (this.scores) {
    const { technical, communication, punctuality } = this.scores;
    const average = (technical + communication + punctuality) / 3;
    this.total_score = Math.round(average * 100) / 100; // Round to 2 decimal places
  }
  next();
});

module.exports = mongoose.model('Evaluation', EvaluationSchema);

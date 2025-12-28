const mongoose = require('mongoose');

const UserProgressSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
    status: { type: String, enum: ['attempted', 'completed'], default: 'attempted' },
    lastQuery: { type: String },
    attempts: { type: Number, default: 0 },
    successfulAttempts: { type: Number, default: 0 },
    isSolved: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('UserProgress', UserProgressSchema);

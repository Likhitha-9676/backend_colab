const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
    studentId: {
        type: String,
        required: true,
        trim: true
    },
    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    status: {
        type: String,
        enum: ['not started', 'in progress', 'review', 'completed'],
        default: 'not started'
    },
    completedModules: {
        type: Number,
        default: 0
    },
    progressPercentage: {
        type: Number,
        default: 0
    },
    enrolledAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model('Enrollment', enrollmentSchema);

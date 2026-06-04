const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    instructor: {
        type: String,
        required: true
    },
    duration: {
        type: String
    },
    totalModules: {
        type: Number,
        default: 10
    }
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);

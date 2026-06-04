const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course'); // Add this to register the model

// Update course progress status
exports.updateStatus = async (req, res) => {
    try {
        const { studentId, courseId, status, completedModules } = req.body;

        // Find the enrollment and populate course to get totalModules
        let enrollment = await Enrollment.findOne({ studentId, courseId }).populate('courseId');

        if (!enrollment) {
            return res.status(404).json({ message: 'Enrollment record not found' });
        }

        // Update fields if provided
        if (status) {
            if (!['not started', 'in progress', 'review', 'completed'].includes(status)) {
                return res.status(400).json({ message: 'Invalid status value' });
            }
            enrollment.status = status;
        }

        if (completedModules !== undefined) {
            enrollment.completedModules = completedModules;
            
            // Calculate percentage
            const totalModules = enrollment.courseId.totalModules || 10;
            enrollment.progressPercentage = Math.round((completedModules / totalModules) * 100);
            
            // Auto-update status to 'completed' if 100%
            if (enrollment.progressPercentage === 100) {
                enrollment.status = 'completed';
            } else if (enrollment.progressPercentage > 0 && enrollment.status === 'not started') {
                enrollment.status = 'in progress';
            }
        }

        enrollment.updatedAt = Date.now();
        await enrollment.save();

        res.status(200).json({
            message: 'Progress updated successfully',
            enrollment
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get all enrolled courses for a student
exports.getStudentEnrollments = async (req, res) => {
    try {
        const { studentId } = req.params;

        const enrollments = await Enrollment.find({ studentId }).populate('courseId');

        if (enrollments.length === 0) {
            return res.status(404).json({ message: 'No courses found for this student' });
        }

        res.status(200).json(enrollments);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

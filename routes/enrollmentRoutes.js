const express = require('express');
const router = express.Router();
const enrollmentController = require('../controllers/enrollmentController');

// Route to get base info
router.get('/', (req, res) => {
    res.json({
        message: "Course Progress API is active",
        endpoints: {
            get_student_progress: "/student/:studentId",
            update_status: "/status (PATCH)"
        }
    });
});

// Route to update status
router.patch('/status', enrollmentController.updateStatus);

// Route to get all courses for a student
router.get('/student/:studentId', enrollmentController.getStudentEnrollments);

module.exports = router;

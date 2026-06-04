require('dotenv').config();
const mongoose = require('mongoose');
const Enrollment = require('./models/Enrollment');
const Course = require('./models/Course');

async function createTestEnrollment() {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/course_tracker');
        
        // Find the first course
        const course = await Course.findOne();
        if (!course) {
            console.log("No courses found. Run seed.js first.");
            process.exit();
        }

        // Create an enrollment
        const testEnrollment = await Enrollment.findOneAndUpdate(
            { studentId: 'STU001', courseId: course._id },
            { status: 'not started' },
            { upsert: true, new: true }
        );

        console.log("\n✅ Test Enrollment Created!");
        console.log("Student ID: STU001");
        console.log("Course ID:  " + course._id);
        console.log("Status:     " + testEnrollment.status);
        console.log("\nTry your API test again with these IDs!\n");

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

createTestEnrollment();

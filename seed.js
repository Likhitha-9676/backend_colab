require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('./models/Course');

async function seedData() {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/course_tracker');
        
        // Create a default course
        const defaultCourse = await Course.create({
            title: "Web Development Masterclass",
            description: "A complete guide to full-stack development.",
            instructor: "Dr. Smith",
            duration: "10 Weeks"
        });

        console.log("\n--- TEST DATA GENERATED ---");
        console.log("Default Student ID: STU001");
        console.log("Default Course ID:  " + defaultCourse._id);
        console.log("---------------------------\n");

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

seedData();

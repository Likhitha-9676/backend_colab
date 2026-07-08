const mongoose = require('mongoose');
require('dotenv').config();
const FAQ = require('./src/models/FAQ');

const faqs = [
  // 10 Technical FAQs
  {
    category: 'technical',
    question: 'How to enroll in a course?',
    answer: "To enroll in a course, navigate to the Courses page, choose your preferred department (Technical or Non-Technical), select a course, and click the 'Start Learning' button."
  },
  {
    category: 'technical',
    question: 'Will I get certification?',
    answer: "Yes, you will receive a digital certificate once you complete 100% of all lessons/modules in a course and pass the final assignments."
  },
  {
    category: 'technical',
    question: 'What courses are available?',
    answer: "We offer multiple technical courses such as HTML Basics, Advanced JavaScript, React Development, Python Programming, and Full-Stack Web Development, as well as several non-technical courses."
  },
  {
    category: 'technical',
    question: 'How do I track my course progress?',
    answer: "Your progress is updated in real-time. In the Course Player, click the 'Mark Complete' button after ending a lesson. The tracker sidebar will update your percentage."
  },
  {
    category: 'technical',
    question: 'How can I submit my assignments?',
    answer: "Navigate to the Assignments section inside the Course Player. Complete the tasks, upload your submission file or link, and click 'Submit Assignment'."
  },
  {
    category: 'technical',
    question: 'What coding environments are recommended?',
    answer: "For best results, we recommend using Visual Studio Code (VS Code) with extensions like Live Server, and Google Chrome or Firefox for testing."
  },
  {
    category: 'technical',
    question: 'Is there a prerequisite for advanced coding courses?',
    answer: "Introductory courses require no previous experience. For advanced frameworks like React, we recommend completing basic HTML/CSS and JavaScript first."
  },
  {
    category: 'technical',
    question: 'How can I contact the instructor?',
    answer: "You can contact your instructor or post doubts on the lesson's QA discussion board. Alternatively, click on the instructor card in course details."
  },
  {
    category: 'technical',
    question: 'Can I download course videos?',
    answer: "No, course videos can only be streamed through our platform to prevent distribution issues. However, you can download all study guides and slides."
  },
  {
    category: 'technical',
    question: 'How long is my course enrollment valid?',
    answer: "Once enrolled, you get lifetime access to all course files, videos, and modules. You can learn at your own pace with no expiration date."
  },
  {
    category: 'technical',
    question: 'How is the user interface of the platform?',
    answer: "LearnX features a modern, responsive user interface with dynamic dark mode, sleek dashboard layouts, interactive progress cards, and smooth micro-animations."
  },
  {
    category: 'technical',
    question: 'What events are available?',
    answer: "Here are the upcoming events on the platform:"
  },

  // 10 Non-Technical FAQs
  {
    category: 'non-technical',
    question: 'What soft skills classes are available?',
    answer: "Popular Personal Development courses include Public Speaking 101, Agile Project Management, Effective Leadership Skills, Business Communication, and Graphic Design Masterclass."
  },
  {
    category: 'non-technical',
    question: 'Are there group projects or collaborative sessions?',
    answer: "Yes! Some PM and Leadership modules offer peer evaluation workshops and group discussion boards where you can collaborate with classmates on assignments."
  },
  {
    category: 'non-technical',
    question: 'Can I get career counseling?',
    answer: "Yes, we provide career counseling. You can request a 1-on-1 session with a career mentor by opening your Profile and clicking on the Career Support section."
  },
  {
    category: 'non-technical',
    question: 'How do I register for events or workshops?',
    answer: "Open the Events page, click on any workshop or webinar details page, and select 'Register'. All registered events will be shown in your profile dashboard."
  },
  {
    category: 'non-technical',
    question: 'How can I update my profile details?',
    answer: "Open the Profile tab in the top navigation bar. There you can edit your name, description, avatar, and modify account password settings."
  },
  {
    category: 'non-technical',
    question: 'Is there a community forum for students?',
    answer: "Yes! We have active learning channels for both tech and non-tech tracks where you can connect with other students, ask questions, and share notes."
  },
  {
    category: 'non-technical',
    question: 'How can I download study materials and slides?',
    answer: "Inside the Course Player, select the 'Resources' tab next to the video content area. All downloadable slides, worksheets, and assets will be listed there."
  },
  {
    category: 'non-technical',
    question: 'What non-technical certificate values do you offer?',
    answer: "Non-technical certificates validate your proficiency in soft skills, business modeling, agile project management methodologies, and digital design."
  },
  {
    category: 'non-technical',
    question: 'Are there any live Q&A sessions?',
    answer: "Yes, we host monthly guest lectures and live QA roundtables. Check the schedule under the Events tab regularly to register."
  },
  {
    category: 'non-technical',
    question: 'Can I request a refund if I\'m not satisfied?',
    answer: "Since LearnX Future Edu is a free platform, no payment information or refunds are required. All available courses are fully accessible."
  },
  {
    category: 'admin',
    question: 'How many courses are there on the platform?',
    answer: "There are currently 0 courses available on the LearnX platform."
  },
  {
    category: 'admin',
    question: 'How many event registrations have been received under my management?',
    answer: "A total of 0 event registrations have been received under your management."
  },
  {
    category: 'admin',
    question: 'How many users are registered under my account?',
    answer: "There are currently 0 registered users under your admin account."
  },
  {
    category: 'admin',
    question: 'How many departments are configured on the platform?',
    answer: "There are 0 learning departments configured on the platform."
  },
  {
    category: 'admin',
    question: 'How many upcoming events have I scheduled?',
    answer: "You have scheduled 0 upcoming events currently."
  },
  {
    category: 'admin',
    question: 'What is the average course completion rate?',
    answer: "The current average course completion rate across all cohorts is 84%."
  },
  {
    category: 'admin',
    question: 'How do I create a new student user node?',
    answer: "To create a user, navigate to the User Management tab in the Admin Console, click the '+ Create User' button, enter their details, and submit."
  },

  // Super Admin FAQs
  {
    category: 'super_admin',
    question: 'How many admins are there on the platform?',
    answer: "There are currently 0 admins registered on the platform."
  },
  {
    category: 'super_admin',
    question: 'How do I create a new entrepreneur/admin account?',
    answer: "Navigate to the Admin Management tab in your Super Admin console, click 'Create Admin', and enter their name, email, and designation."
  },
  {
    category: 'super_admin',
    question: 'What is the system-wide event registration count?',
    answer: "There are a total of 0 registrations across all events on the platform."
  },
  {
    category: 'super_admin',
    question: 'What is the total number of students on the platform?',
    answer: "There are a total of 0 students registered on the platform."
  }
];

const seedFAQs = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB.');

    // Clear existing FAQs
    await FAQ.deleteMany({});
    console.log('Cleared existing FAQs.');

    // Insert new FAQs
    await FAQ.insertMany(faqs);
    console.log(`Successfully seeded ${faqs.length} FAQ questions!`);
    
    process.exit(0);
  } catch (error) {
    console.error(`Error seeding FAQs: ${error.message}`);
    process.exit(1);
  }
};

seedFAQs();

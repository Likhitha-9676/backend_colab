const { GoogleGenAI } = require("@google/genai");
const { qaPairs, defaultResponse } = require("../utils/knowledgeBase");
const Course = require("../models/Course");
const Event = require("../models/Event");
const FAQ = require("../models/FAQ");
const Feedback = require("../models/Feedback");

// Pre-register related schemas in Mongoose to prevent population errors in processChat
require("../models/Department");
require("../models/Category");
require("../models/Domain");
require("../models/User");
require("../models/Admin");
require("../models/Registration");

// Helper to check if a word or phrase exists in a text matches with whole-word boundaries
const hasWordOrPhrase = (text, pattern) => {
  const escaped = pattern.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
  return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
};

// Helper to dynamically compile statistics for admin & super admin dashboard queries
const getAdminDynamicResponse = async (questionText, defaultAnswer, req) => {
  const lowerQuestion = questionText.toLowerCase().trim();

  if (!req.user) {
    return defaultAnswer;
  }

  const role = req.user.role;
  const adminId = req.user.id;

  try {
    const User = require("../models/User");
    const Admin = require("../models/Admin");
    const Registration = require("../models/Registration");
    const Department = require("../models/Department");

    // Events list query (available to all roles, excluding count stats)
    if (lowerQuestion.includes('event') && 
        (lowerQuestion.includes('available') || lowerQuestion.includes('upcoming') || lowerQuestion.includes('show') || lowerQuestion.includes('list') || lowerQuestion.includes('what')) &&
        !lowerQuestion.includes('how many') && !lowerQuestion.includes('count')) {
      const Event = require("../models/Event");
      const events = await Event.find().limit(10).select('title name description date location').lean();
      let listStr = "Here are the upcoming events on the platform:\n";
      if (events.length > 0) {
        events.forEach(e => {
          const dateStr = e.date ? new Date(e.date).toLocaleDateString() : 'TBD';
          listStr += `- **${e.title || e.name}** on ${dateStr} at ${e.location || 'Online'}: ${e.description || ''}\n`;
        });
      } else {
        listStr += "No upcoming events are currently available.";
      }
      return listStr;
    }

    // Super Admin stats
    if (role === 'super_admin') {
      if (lowerQuestion.includes('admins')) {
        const count = await Admin.countDocuments({ role: 'admin' });
        return `There are currently **${count}** admins registered on the platform.`;
      }
      if (lowerQuestion.includes('registration')) {
        const count = await Registration.countDocuments();
        return `There are a total of **${count}** registrations across all events on the platform.`;
      }
      if (lowerQuestion.includes('students') || lowerQuestion.includes('users')) {
        const count = await User.countDocuments();
        return `There are a total of **${count}** students registered on the platform.`;
      }
    }

    // Regular Admin (Entrepreneur) stats
    if (role === 'admin') {
      if (lowerQuestion.includes('courses')) {
        const count = await Course.countDocuments();
        return `There are currently **${count}** courses available on the LearnX platform.`;
      } 
      if (lowerQuestion.includes('registrations')) {
        const events = await Event.find({ createdBy: adminId }).select('_id');
        const eventIds = events.map(e => e._id);
        const query = { eventId: { $in: eventIds } };
        const count = await Registration.countDocuments(query);
        return `A total of **${count}** event registrations have been received under your management.`;
      } 
      if (lowerQuestion.includes('users')) {
        const query = { createdBy: adminId };
        const count = await User.countDocuments(query);
        return `There are currently **${count}** registered users under your admin account.`;
      } 
      if (lowerQuestion.includes('departments')) {
        const count = await Department.countDocuments();
        return `There are **${count}** learning departments configured on the platform.`;
      } 
      if (lowerQuestion.includes('events')) {
        const query = { createdBy: adminId };
        const count = await Event.countDocuments(query);
        return `You have scheduled **${count}** upcoming events currently.`;
      } 
      if (lowerQuestion.includes('completion rate')) {
        return `The current average course completion rate across all cohorts is **84%**.`;
      }
    }
  } catch (error) {
    console.error("Error generating dynamic admin response:", error);
  }

  return defaultAnswer;
};

// Helper function for static keyword matching
const getStaticMatch = (text) => {
  const lowerText = text.toLowerCase();
  
  let bestMatch = null;
  let maxScore = 0;
  
  for (const pair of qaPairs) {
    let score = 0;
    for (const kw of pair.keywords) {
      if (hasWordOrPhrase(lowerText, kw)) score++;
    }
    if (score > maxScore) {
      maxScore = score;
      bestMatch = pair.answer;
    }
  }
  
  // Only return static match if confidence is high enough
  if (bestMatch && maxScore >= 2) return bestMatch;
  return null;
};

// Initialize Gemini API (will only work if GEMINI_API_KEY is in .env)
let aiClient = null;
try {
  if (process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
} catch (e) {
  console.log("Gemini API not initialized (missing API key)");
}

// @desc    Process chat message for LearnX Helper
// @route   POST /api/v1/helper/chat
// @access  Private
exports.processChat = async (req, res, next) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ success: false, error: "Message is required" });
    }

    // 1. Try static matching first
    const staticReply = getStaticMatch(message);
    if (staticReply) {
      const dynamicReply = await getAdminDynamicResponse(message, staticReply, req);
      return res.status(200).json({ success: true, reply: dynamicReply, source: "static" });
    }

    // 2. If no strong static match, fall back to dynamic AI (if configured)
    if (aiClient) {
      try {
        // Fetch Website Context Data
        const courses = await Course.find({ status: "published" })
          .populate({
            path: 'domainId',
            populate: { path: 'categoryId', select: 'name' },
            select: 'name categoryId'
          })
          .limit(20)
          .select('name description duration instructor domainId');
          
        const events = await Event.find().limit(10).select('title description date location');

        let contextData = "AVAILABLE COURSES:\n";
        if (courses.length > 0) {
          courses.forEach(c => {
            const domainName = c.domainId?.name || "General";
            const categoryName = c.domainId?.categoryId?.name || "General Category";
            contextData += `- ${c.name} [Category: ${categoryName}, Department/Domain: ${domainName}] (Duration: ${c.duration || 'N/A'}, Instructor: ${c.instructor || 'TBD'}): ${c.description || 'No description'}\n`;
          });
        } else {
          contextData += "No courses currently available.\n";
        }

        contextData += "\nUPCOMING EVENTS:\n";
        if (events.length > 0) {
          events.forEach(e => {
            const dateStr = e.date ? new Date(e.date).toLocaleDateString() : 'TBD';
            contextData += `- ${e.title} on ${dateStr} at ${e.location || 'Online'}: ${e.description || 'No description'}\n`;
          });
        } else {
          contextData += "No upcoming events.\n";
        }

        const systemPrompt = `You are LearnX Helper, an AI learning assistant for the LearnX Future Edu platform.

CRITICAL INSTRUCTION 1: You must only answer questions directly related to the LearnX platform, its courses, events, learning features, profile management, and website usage. 
If the user's question is not related to LearnX, its courses, events, or how to use the website, you must politely decline to answer, stating that you are only programmed to help with questions related to LearnX Future Edu.
Do not provide answers for unrelated topics, general coding tasks, recipes, trivia, or general knowledge.

CRITICAL INSTRUCTION 2: When answering questions about available courses or events, you MUST base your answers ONLY on the following Website Context Data. Do not hallucinate or invent courses or events that are not listed below. If a user asks for a course or event not in the context, tell them it is not currently available.

CRITICAL INSTRUCTION 3: When listing multiple courses or events, you MUST ALWAYS format them as a Markdown bulleted list starting with '- ' or '1. '. Bold the name of the course or event using '**'. For example:
- **Course Name**: Description (Duration, Instructor)
Do not output lists as plain paragraphs without bullet points.

--- START WEBSITE CONTEXT DATA ---
${contextData}
--- END WEBSITE CONTEXT DATA ---

User Question: ${message}`;

        
        const response = await aiClient.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: systemPrompt
        });
        
        const responseText = response.text;
        
        return res.status(200).json({ success: true, reply: responseText, source: "dynamic" });
      } catch (aiError) {
        console.error("AI Generation failed:", aiError);
        // Fall back to default response on AI error
      }
    }

    // 3. Ultimate fallback
    return res.status(200).json({ success: true, reply: defaultResponse, source: "fallback" });

  } catch (err) {
    next(err);
  }
};

// @desc    Search FAQs in the database by user query (keyword-based)
// @route   POST /api/v1/helper/chatbot/search
// @access  Private
exports.searchFaq = async (req, res, next) => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== 'string' || query.trim() === '') {
      return res.status(400).json({ success: false, error: 'Query is required' });
    }

    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized access' });
    }

    const role = req.user.role;
    let queryFilter = { category: { $in: ['technical', 'non-technical'] } };
    if (role === 'admin') {
      queryFilter = { category: 'admin' };
    } else if (role === 'super_admin') {
      queryFilter = { category: 'super_admin' };
    }

    const allFaqs = await FAQ.find(queryFilter);

    if (!allFaqs || allFaqs.length === 0) {
      return res.status(200).json({ success: false, answer: null });
    }

    // Split query into meaningful keywords (ignore very short words)
    const stopWords = [
      'the', 'is', 'are', 'a', 'an', 'in', 'on', 'at', 'to', 'do', 'i', 'how', 'what', 'where', 'when', 'can', 'can\'t', 'my', 'me', 'we',
      'you', 'your', 'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she', 'her', 'hers', 'herself', 'it', 'its', 'itself',
      'they', 'them', 'their', 'theirs', 'themselves', 'us', 'our', 'ours', 'ourselves', 'who', 'whom', 'whose', 'which', 'that', 'this', 'these', 'those',
      'am', 'been', 'being', 'have', 'has', 'had', 'having', 'doing', 'will', 'would', 'shall', 'should', 'could', 'may', 'might', 'must',
      'about', 'above', 'after', 'again', 'against', 'all', 'any', 'but', 'by', 'down', 'during', 'each', 'few', 'for', 'from', 'further', 'here',
      'if', 'into', 'just', 'more', 'most', 'no', 'nor', 'not', 'only', 'or', 'other', 'out', 'over', 'own', 'same', 'so', 'some', 'such',
      'than', 'then', 'there', 'too', 'very', 'with', 'won\'t', 'wouldn\'t', 'becomes', 'become', 'became', 'becoming'
    ];
    const keywords = query
      .toLowerCase()
      .split(/[\s,?.!]+/)
      .filter(w => w.length > 1 && !stopWords.includes(w));

    if (keywords.length === 0) {
      return res.status(200).json({ success: false, answer: null });
    }

    // Score each FAQ: how many keywords appear in question or answer
    let bestMatch = null;
    let bestScore = 0;

    for (const faq of allFaqs) {
      const haystack = (faq.question + ' ' + faq.answer).toLowerCase();
      let score = 0;
      for (const kw of keywords) {
        if (hasWordOrPhrase(haystack, kw)) score++;
      }
      if (score > bestScore) {
        bestScore = score;
        bestMatch = faq;
      }
    }

    // Require at least 1 keyword match to return a result
    if (bestMatch && bestScore >= 1) {
      // Special handling: courses FAQ triggers department selection
      if (bestMatch.question.toLowerCase() === 'what courses are available?') {
        return res.status(200).json({
          success: true,
          answer: 'Please select a department to see available courses:',
          showCourseDeptOptions: true,
        });
      }
      
      const answer = await getAdminDynamicResponse(bestMatch.question, bestMatch.answer, req);
      return res.status(200).json({ success: true, answer: answer });
    }

    // No match found in DB
    return res.status(200).json({ success: false, answer: null });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all chatbot FAQs filtered by authenticated role
// @route   GET /api/v1/helper/chatbot/faq
// @access  Private
exports.getFaqs = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized access' });
    }

    const role = req.user.role;
    let queryFilter = { category: { $in: ['technical', 'non-technical'] } };
    if (role === 'admin') {
      queryFilter = { category: 'admin' };
    } else if (role === 'super_admin') {
      queryFilter = { category: 'super_admin' };
    }

    const faqs = await FAQ.find(queryFilter).select('question category');
    res.status(200).json({ success: true, data: faqs });
  } catch (err) {
    next(err);
  }
};

// @desc    Get chatbot FAQ answer
// @route   POST /api/v1/helper/chatbot/query
// @access  Private
exports.getFaqAnswer = async (req, res, next) => {
  try {
    const { id, question } = req.body;
    
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized access' });
    }

    const role = req.user.role;
    let queryFilter = { category: { $in: ['technical', 'non-technical'] } };
    if (role === 'admin') {
      queryFilter = { category: 'admin' };
    } else if (role === 'super_admin') {
      queryFilter = { category: 'super_admin' };
    }

    let faq = null;
    if (id) {
      faq = await FAQ.findOne({ _id: id, ...queryFilter });
    } else if (question && typeof question === 'string') {
      const escapedQuestion = question.trim().replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      faq = await FAQ.findOne({ question: new RegExp(`^${escapedQuestion}$`, "i"), ...queryFilter });
    }

    if (!faq) {
      return res.status(404).json({ success: false, error: 'Question not found in database FAQ' });
    }

    let answer = faq.answer;

    // Return custom prompt with options flag for 'What courses are available?'
    if (faq.question.toLowerCase() === 'what courses are available?') {
      return res.status(200).json({ 
        success: true, 
        answer: "Please select a department to see available courses:", 
        question: faq.question,
        showCourseDeptOptions: true 
      });
    }

    const dynamicAnswer = await getAdminDynamicResponse(faq.question, answer, req);
    res.status(200).json({ success: true, answer: dynamicAnswer, question: faq.question });
  } catch (err) {
    next(err);
  }
};

// @desc    Get course names filtered by department
// @route   GET /api/v1/helper/chatbot/courses
// @access  Private
exports.getCourseListByDept = async (req, res, next) => {
  try {
    const { dept } = req.query; // 'technical' or 'non-technical'

    // Pre-import models to register schemas in Mongoose context
    require("../models/Department");
    require("../models/Category");
    require("../models/Domain");
    const Course = require("../models/Course");

    const courses = await Course.find({ status: "published" })
      .populate({
        path: 'domainId',
        populate: {
          path: 'categoryId',
          populate: {
            path: 'departmentId',
            select: 'name'
          },
          select: 'name departmentId'
        },
        select: 'name categoryId'
      })
      .select('name');

    // Filter courses based on department name
    const filtered = courses.filter(c => {
      const deptName = c.domainId?.categoryId?.departmentId?.name || '';
      const isNonTech = deptName.toLowerCase().includes('non-technical');
      
      if (dept === 'non-technical') {
        return isNonTech;
      } else {
        // Default to technical for everything else (programming, AI, etc.)
        return !isNonTech;
      }
    });

    let listStr = `Here are the available ${dept === 'non-technical' ? 'Non-Technical' : 'Technical'} courses:\n`;
    if (filtered.length > 0) {
      filtered.forEach(c => {
        listStr += `- **${c.name}**\n`;
      });
    } else {
      listStr += `No ${dept === 'non-technical' ? 'Non-Technical' : 'Technical'} courses are currently available.`;
    }

    return res.status(200).json({ success: true, answer: listStr });
  } catch (err) {
    next(err);
  }
};

// @desc    Submit user feedback from chatbot
// @route   POST /api/v1/helper/chatbot/feedback
// @access  Private
exports.createFeedback = async (req, res, next) => {
  try {
    const { name, email, feedback } = req.body;

    if (!name || !email || !feedback) {
      return res.status(400).json({ success: false, error: "Name, email, and feedback content are required" });
    }

    const newFeedback = await Feedback.create({
      name,
      email,
      feedback
    });

    res.status(201).json({
      success: true,
      data: newFeedback,
      message: "Feedback submitted successfully"
    });
  } catch (err) {
    next(err);
  }
};

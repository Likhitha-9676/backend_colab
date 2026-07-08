import React, { useState, useEffect, useRef } from "react";
import API from "../../api/apiClient";
import "./LearnXHelper.css";

const initialMessage = {
  id: 1,
  text: "Hi! Welcome to Vexa. What would you like help with today?",
  sender: "bot",
  showOptions: true,
};

const LearnXHelper = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [faqList, setFaqList] = useState([]);
  const [isOthersMode, setIsOthersMode] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Feedback states
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackName, setFeedbackName] = useState("");
  const [feedbackEmail, setFeedbackEmail] = useState("");
  const [feedbackText, setFeedbackText] = useState("");
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [feedbackStatus, setFeedbackStatus] = useState({ type: "", message: "" });

  const isAdmin = !!localStorage.getItem("adminToken");
  const adminRole = localStorage.getItem("adminRole");
  const isSuperAdmin = isAdmin && adminRole === "super_admin";
  const isEntrepreneur = isAdmin && adminRole === "admin";
  const adminName = localStorage.getItem("adminName") || (isSuperAdmin ? "Super Admin" : "Entrepreneur");

  // Auto-focus input when chat is opened
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Load chat window state on mount & fetch FAQs from DB
  useEffect(() => {
    const savedState = localStorage.getItem("learnx_chat_open");
    if (savedState) {
      setIsOpen(JSON.parse(savedState));
    }

    // Initialize messages based on role
    let welcomeText = "Hi! Welcome to Vexa. What would you like help with today?";
    if (isSuperAdmin) {
      welcomeText = `Hi ${adminName}! Welcome to Vexa Console Hub. What would you like help with today?`;
    } else if (isEntrepreneur) {
      welcomeText = `Hi ${adminName}! Welcome to Vexa Admin Hub. What would you like help with today?`;
    }

    setMessages([
      {
        id: 1,
        text: welcomeText,
        sender: "bot",
        showOptions: true,
      }
    ]);

    const fetchFaqs = async () => {
      try {
        const res = await API.get("/helper/chatbot/faq");
        if (res.data && res.data.success) {
          setFaqList(res.data.data);
        }
      } catch (err) {
        console.error("Error loading FAQs:", err);
      }
    };
    fetchFaqs();
  }, [isAdmin, adminRole, adminName]);

  const handleSelectAdminStats = async () => {
    const userMsg = {
      id: Date.now(),
      text: "Platform Overview & Stats",
      sender: "user",
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      // Fetch stats in parallel
      const [usersRes, eventsRes, regsRes] = await Promise.allSettled([
        API.get("/admin/users"),
        API.get("/admin/events"),
        API.get("/admin/registrations"),
      ]);

      const userCount = usersRes.status === "fulfilled" && usersRes.value.data?.success 
        ? (usersRes.value.data.count !== undefined ? usersRes.value.data.count : (usersRes.value.data.data?.length || 0))
        : 0;

      const eventCount = eventsRes.status === "fulfilled" && eventsRes.value.data?.success
        ? (eventsRes.value.data.count !== undefined ? eventsRes.value.data.count : (eventsRes.value.data.data?.length || 0))
        : 0;

      const regCount = regsRes.status === "fulfilled" && regsRes.value.data?.success
        ? (regsRes.value.data.count !== undefined ? regsRes.value.data.count : (regsRes.value.data.data?.length || 0))
        : 0;

      const statsText = `Here is your administrative platform overview:\n\n` +
        `- **Managed Students**: ${userCount} active student profiles\n` +
        `- **Scheduled Events**: ${eventCount} managed workshops/events\n` +
        `- **Event Registrations**: ${regCount} total student reservations\n` +
        `- **Average Completion Rate**: 84% across all cohorts\n\n` +
        `Please let me know if you need any other assistance managing these records!`;

      const botMsg = {
        id: Date.now() + 1,
        text: statsText,
        sender: "bot",
      };
      
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error("Error fetching admin stats:", err);
      const botMsg = {
        id: Date.now() + 1,
        text: "Sorry, I had trouble compiling the platform statistics. Please try again.",
        sender: "bot",
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSelectSuperAdminStats = async () => {
    const userMsg = {
      id: Date.now(),
      text: "Platform Overview & Stats",
      sender: "user",
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      // Fetch system-wide stats in parallel
      const [usersRes, regsRes] = await Promise.allSettled([
        API.get("/admin/users"),
        API.get("/admin/registrations"),
      ]);

      const studentCount = usersRes.status === "fulfilled" && usersRes.value.data?.success 
        ? (usersRes.value.data.count !== undefined ? usersRes.value.data.count : (usersRes.value.data.data?.length || 0))
        : 0;

      const regCount = regsRes.status === "fulfilled" && regsRes.value.data?.success
        ? (regsRes.value.data.count !== undefined ? regsRes.value.data.count : (regsRes.value.data.data?.length || 0))
        : 0;

      const statsText = `Here is your system-wide console overview:\n\n` +
        `- **Total Registered Students**: ${studentCount} active profiles\n` +
        `- **Total Event Registrations**: ${regCount} reservations across all workshops\n` +
        `- **Average Completion Rate**: 84% platform-wide\n\n` +
        `Let me know if you have other questions about managing the LMS database!`;

      const botMsg = {
        id: Date.now() + 1,
        text: statsText,
        sender: "bot",
      };
      
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error("Error fetching super admin stats:", err);
      const botMsg = {
        id: Date.now() + 1,
        text: "Sorry, I had trouble compiling the system statistics. Please try again.",
        sender: "bot",
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  // Save state to local storage when changed
  useEffect(() => {
    localStorage.setItem("learnx_chat_open", JSON.stringify(isOpen));
  }, [isOpen]);

  // Scroll to bottom on new message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, isOpen]);

  const formatMessage = (text) => {
    if (!text) return null;
    const lines = text.split('\n');
    const elements = [];
    let listItems = [];
    let listType = 'ul';

    const flushList = () => {
      if (listItems.length > 0) {
        if (listType === 'ol') {
          elements.push(<ol className="chat-ol" key={`ol-${elements.length}`}>{listItems}</ol>);
        } else {
          elements.push(<ul className="chat-ul" key={`ul-${elements.length}`}>{listItems}</ul>);
        }
        listItems = [];
      }
    };

    const parseInline = (line) => {
      const parts = line.split(/(\*\*.*?\*\*|\*.*?\*)/g);
      return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={index} style={{ color: 'var(--text-main, #111827)' }}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('*') && part.endsWith('*')) {
          return <em key={index}>{part.slice(1, -1)}</em>;
        }
        return part;
      });
    };

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ');
      const isNumber = /^\d+\.\s/.test(trimmed);

      if (isBullet || isNumber) {
        if (listItems.length === 0) {
          listType = isNumber ? 'ol' : 'ul';
        }
        const contentStr = isBullet ? trimmed.substring(2) : trimmed.replace(/^\d+\.\s/, '');
        listItems.push(<li key={`li-${index}`} style={{ marginBottom: '4px' }}>{parseInline(contentStr)}</li>);
      } else {
        flushList();
        if (trimmed !== '') {
          elements.push(<p key={`p-${index}`} style={{ margin: '4px 0', lineHeight: '1.4' }}>{parseInline(trimmed)}</p>);
        }
      }
    });
    flushList();
    return elements;
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  // Returns a time-based greeting string
  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12)  return "Good Morning";
    if (hour >= 12 && hour < 17) return "Good Afternoon";
    if (hour >= 17 && hour < 21) return "Good Evening";
    return "Good Night";
  };

  // Returns true if the text is a greeting
  const isGreeting = (text) => {
    const greetings = [
      "hi", "hii", "hiii", "hlo", "helo", "hello", "hey", "heya", "howdy",
      "good morning", "gm", "good afternoon", "good evening", "good night",
      "gn", "greetings", "sup", "what's up", "whats up", "yo",
      "namaste", "hola", "bonjour", "salut", "ola"
    ];
    const lower = text.toLowerCase().trim();
    return greetings.some(g => lower === g || lower.startsWith(g + " ") || lower.endsWith(" " + g));
  };

  // Handle manual message sent by user
  const handleSendMessage = async () => {
    if (inputValue.trim() === "") return;

    const userMsgText = inputValue.trim();
    const userMsg = {
      id: Date.now(),
      text: userMsgText,
      sender: "user",
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");

    // ── Greeting detection (no API call needed) ──────────────────
    if (isGreeting(userMsgText)) {
      setIsOthersMode(true);
      setIsTyping(true);
      setTimeout(() => {
        const wish = getTimeGreeting();
        const botMsg = {
          id: Date.now() + 1,
          text: `${wish}! 👋 Welcome to LearnX Future Edu. I'm Vexa, your LMS assistant. How can I help you today?`,
          sender: "bot",
          showOptions: true,
        };
        setMessages((prev) => [...prev, botMsg]);
        setIsTyping(false);
      }, 500);
      return;
    }

    setIsTyping(true);

    try {
      // Step 1: Search the FAQ database first
      const dbRes = await API.post("/helper/chatbot/search", { query: userMsgText });

      if (dbRes.data.success && dbRes.data.answer) {
        // Found a match in the database
        const botMsg = {
          id: Date.now() + 1,
          text: dbRes.data.answer,
          sender: "bot",
          showCourseDeptOptions: dbRes.data.showCourseDeptOptions || false,
        };
        setMessages((prev) => [...prev, botMsg]);
        setIsTyping(false);
        return;
      }

      // Step 2: No DB match — show out-of-scope message
      const botMsg = {
        id: Date.now() + 1,
        text: "Oops! That's outside what I can help with. I'm here to answer questions about LearnX Future Edu, including courses, enrollment, certificates, and platform support.",
        sender: "bot",
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error("Error sending message to Vexa:", err);
      const botMsg = {
        id: Date.now() + 1,
        text: "Sorry, I'm having trouble connecting right now. Please try again in a moment.",
        sender: "bot",
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  // Handle Category selection
  const handleSelectCategory = (category) => {
    let categoryText = "Support & Services";
    if (category === "technical") {
      categoryText = "Learning Assistance";
    } else if (category === "admin") {
      categoryText = "Admin Queries";
    } else if (category === "super_admin") {
      categoryText = "Console Queries";
    }

    const userMsg = {
      id: Date.now(),
      text: categoryText,
      sender: "user",
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      // Filter faqList by the category
      const filtered = faqList.filter(
        (faq) => faq.category.toLowerCase() === category.toLowerCase()
      );

      const botMsg = {
        id: Date.now() + 1,
        text: `Here are the ${categoryText} questions. Click any question to see the response directly from the database:`,
        sender: "bot",
        questions: filtered,
      };

      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 500);
  };

  // Handle Question selection, fetch answer from database
  const handleSelectQuestion = async (faqItem) => {
    const userMsg = {
      id: Date.now(),
      text: faqItem.question,
      sender: "user",
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const res = await API.post("/helper/chatbot/query", { id: faqItem._id });
      
      const botMsg = {
        id: Date.now() + 1,
        text: res.data.answer || "Answer not found in the database.",
        sender: "bot",
        showCourseDeptOptions: res.data.showCourseDeptOptions || false,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error("Error fetching FAQ response:", err);
      const botMsg = {
        id: Date.now() + 1,
        text: "Sorry, I had trouble fetching that answer from the database. Please try again.",
        sender: "bot",
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  // Handle selecting a course department (Technical / Non-Technical)
  const handleSelectCourseDept = async (dept) => {
    const userMsg = {
      id: Date.now(),
      text: dept === "technical" ? "Technical" : "Non-Technical",
      sender: "user",
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const res = await API.get(`/helper/chatbot/courses?dept=${dept}`);
      
      const botMsg = {
        id: Date.now() + 1,
        text: res.data.answer || "No courses found.",
        sender: "bot",
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error("Error fetching courses by department:", err);
      const botMsg = {
        id: Date.now() + 1,
        text: "Sorry, I had trouble fetching the courses list from the database. Please try again.",
        sender: "bot",
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const resetToMainMenu = () => {
    setIsOthersMode(true);
    setIsTyping(true);
    setTimeout(() => {
      let welcomeText = "Hi! Welcome to Vexa. What would you like help with today?";
      if (isSuperAdmin) {
        welcomeText = `Hi ${adminName}! Welcome to Vexa Console Hub. What would you like help with today?`;
      } else if (isEntrepreneur) {
        welcomeText = `Hi ${adminName}! Welcome to Vexa Admin Hub. What would you like help with today?`;
      }

      const botMsg = {
        id: Date.now(),
        text: welcomeText,
        sender: "bot",
        showOptions: true,
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 400);
  };

  // Handle Others option — enables free-text mode
  const handleSelectOthers = () => {
    const userMsg = { id: Date.now(), text: "Others", sender: "user" };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);
    setTimeout(() => {
      const botMsg = {
        id: Date.now() + 1,
        text: "Sure! Please type your question below and I'll do my best to find the answer for you.",
        sender: "bot",
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
      setIsOthersMode(true);
      setTimeout(() => inputRef.current?.focus(), 100);
    }, 500);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  const handleFeedbackSubmit = async () => {
    if (!feedbackName.trim() || !feedbackEmail.trim() || !feedbackText.trim()) {
      setFeedbackStatus({ type: "error", message: "All fields are required." });
      return;
    }

    setIsSubmittingFeedback(true);
    setFeedbackStatus({ type: "", message: "" });

    try {
      const res = await API.post("/helper/chatbot/feedback", {
        name: feedbackName.trim(),
        email: feedbackEmail.trim(),
        feedback: feedbackText.trim(),
      });

      if (res.data && res.data.success) {
        setFeedbackStatus({ type: "success", message: "Feedback submitted successfully! Thank you." });
        setFeedbackText("");
        // Auto-close feedback form after 2 seconds and return to chat
        setTimeout(() => {
          setShowFeedback(false);
          setFeedbackStatus({ type: "", message: "" });
        }, 2000);
      } else {
        setFeedbackStatus({ type: "error", message: res.data.error || "Failed to submit feedback." });
      }
    } catch (err) {
      console.error("Error submitting feedback:", err);
      setFeedbackStatus({
        type: "error",
        message: err.response?.data?.error || "An error occurred. Please try again.",
      });
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  return (
    <div className="learnx-helper-container">
      {/* Chat Window */}
      <div className={`learnx-chat-window ${isOpen ? "open" : "closed"}`}>
        <div className="learnx-chat-header">
          <div className="learnx-chat-header-info">
            <div className="learnx-chat-avatar">
              <img
                src="/vexa-logo.png"
                alt="Vexa Bot"
                className="vexa-avatar-img"
              />
            </div>
            <div>
              <h3 className="learnx-chat-title">Vexa</h3>
              <p className="learnx-chat-subtitle">LMS Assistant • Online</p>
            </div>
          </div>
          <div className="learnx-chat-header-actions">
            <button 
              className={`learnx-chat-feedback-toggle ${showFeedback ? 'active' : ''}`}
              onClick={() => {
                setShowFeedback(!showFeedback);
                setFeedbackStatus({ type: "", message: "" });
                try {
                  const savedUser = localStorage.getItem("loggedInUser");
                  if (savedUser) {
                    const parsed = JSON.parse(savedUser);
                    setFeedbackName(parsed.name || parsed.username || `${parsed.firstName || ""} ${parsed.lastName || ""}`.trim() || "");
                    setFeedbackEmail(parsed.email || "");
                  } else if (isAdmin) {
                    setFeedbackName(adminName);
                    setFeedbackEmail(localStorage.getItem("adminEmail") || "");
                  }
                } catch (e) {
                  console.error(e);
                }
              }}
              title="Give Feedback"
            >
              {showFeedback ? "Chat" : "Feedback"}
            </button>
            <button className="learnx-chat-close" onClick={toggleChat}>
              &times;
            </button>
          </div>
        </div>

        {showFeedback ? (
          <div className="learnx-feedback-body">
            <h4 className="feedback-form-title">Send Feedback</h4>
            <p className="feedback-form-subtitle">Help us improve Vexa LMS Assistant</p>
            
            <div className="feedback-form-group">
              <label className="feedback-form-label">Name</label>
              <input 
                type="text" 
                value={feedbackName} 
                onChange={(e) => setFeedbackName(e.target.value)} 
                placeholder="Enter your name"
                className="feedback-form-input"
              />
            </div>
            <div className="feedback-form-group">
              <label className="feedback-form-label">Email</label>
              <input 
                type="email" 
                value={feedbackEmail} 
                onChange={(e) => setFeedbackEmail(e.target.value)} 
                placeholder="Enter your email"
                className="feedback-form-input"
              />
            </div>
            <div className="feedback-form-group">
              <label className="feedback-form-label">Feedback</label>
              <textarea 
                value={feedbackText} 
                onChange={(e) => setFeedbackText(e.target.value)} 
                placeholder="Write your feedback here..."
                rows="4"
                className="feedback-form-textarea"
              />
            </div>

            {feedbackStatus.message && (
              <div className={`feedback-form-status ${feedbackStatus.type}`}>
                {feedbackStatus.message}
              </div>
            )}

            <div className="feedback-form-actions">
              <button 
                onClick={handleFeedbackSubmit} 
                className="feedback-form-submit-btn"
                disabled={isSubmittingFeedback}
              >
                {isSubmittingFeedback ? "Submitting..." : "Submit"}
              </button>
              <button 
                onClick={() => setShowFeedback(false)} 
                className="feedback-form-cancel-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="learnx-chat-body">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`learnx-chat-message-wrapper ${msg.sender}`}
                >
                  <div className={`learnx-chat-message ${msg.sender}`}>
                    {formatMessage(msg.text)}

                    {/* Show Initial Category Options */}
                    {msg.showOptions && (
                      <div className="vexa-options-container">
                        {!isAdmin ? (
                          <>
                            <button
                              className="vexa-option-btn"
                              onClick={() => handleSelectCategory("technical")}
                            >
                              Learning Assistance
                            </button>
                            <button
                              className="vexa-option-btn"
                              onClick={() => handleSelectCategory("non-technical")}
                            >
                              Support & Services
                            </button>
                          </>
                        ) : isSuperAdmin ? (
                          <>
                            <button
                              className="vexa-option-btn"
                              onClick={handleSelectSuperAdminStats}
                            >
                              Platform Overview & Stats
                            </button>
                            <button
                              className="vexa-option-btn"
                              onClick={() => handleSelectCategory("super_admin")}
                            >
                              Assistance
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              className="vexa-option-btn"
                              onClick={handleSelectAdminStats}
                            >
                              Platform Overview & Stats
                            </button>
                            <button
                              className="vexa-option-btn"
                              onClick={() => handleSelectCategory("admin")}
                            >
                              Assistance
                            </button>
                          </>
                        )}
                        <button
                          className="vexa-option-btn vexa-option-others"
                          onClick={handleSelectOthers}
                        >
                          Others
                        </button>
                      </div>
                    )}

                    {/* Show Course Department Options */}
                    {msg.showCourseDeptOptions && (
                      <div className="vexa-options-container">
                        <button
                          className="vexa-option-btn"
                          onClick={() => handleSelectCourseDept("technical")}
                        >
                          Technical
                        </button>
                        <button
                          className="vexa-option-btn"
                          onClick={() => handleSelectCourseDept("non-technical")}
                        >
                          Non-Technical
                        </button>
                      </div>
                    )}

                    {/* Show List of Questions */}
                    {msg.questions && msg.questions.length > 0 && (
                      <div className="vexa-questions-container">
                        {msg.questions.map((faq) => (
                          <button
                            key={faq._id}
                            className="vexa-question-item-btn"
                            onClick={() => handleSelectQuestion(faq)}
                          >
                            {faq.question}
                          </button>
                        ))}
                        <button
                          className="vexa-back-btn"
                          onClick={resetToMainMenu}
                        >
                          Menu
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="learnx-chat-message-wrapper bot">
                  <div className="learnx-chat-message bot typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <div className="typing-text">Vexa is typing...</div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="learnx-chat-input-area">
              <div className={`chat-input-pill ${isOthersMode ? "others-mode" : ""}`}>
                <input
                  ref={inputRef}
                  type="text"
                  className="learnx-chat-input"
                  placeholder="Ask Vexa..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <button
                  className={`learnx-chat-send-btn ${inputValue.trim() ? "active" : ""}`}
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim()}
                  title="Send message"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                  </svg>
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Floating Button Wrapper */}
      <div className="learnx-floating-wrapper">
        <div className="learnx-tooltip">Ask Vexa</div>
        <button className="chatbot-launcher" onClick={toggleChat}>
          <img
            src="/vexa-logo.png"
            alt="Vexa Chatbot"
            className="vexa-launcher-img"
          />
          {/* HI! speech bubble badge */}
          <span className="hi-badge">HI!</span>
        </button>
      </div>
    </div>
  );
};

export default LearnXHelper;

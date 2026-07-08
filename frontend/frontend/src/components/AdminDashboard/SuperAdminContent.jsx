import React, { useState, useEffect } from 'react';
import { Plus, Wand2, ChevronRight, CheckCircle, BookOpen, Layers, Target, Video, CheckSquare, Trash2, ArrowLeft, PenTool, Building2, FolderTree, Network } from 'lucide-react';
import api from '../../api/apiClient';

const stepperStyles = `
.stepper-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: var(--bg-surface);
  border-radius: 12px;
  border: 1px solid var(--border-color);
}
.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  opacity: 0.5;
  transition: all 0.3s ease;
  position: relative;
  flex: 1;
}
.step-item.active { opacity: 1; }
.step-item.completed { opacity: 0.8; }
.step-icon {
  width: 40px; height: 40px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  background: var(--border-color);
  font-weight: bold;
  z-index: 1;
  position: relative;
}
.step-item.active .step-icon { background: #3b82f6; color: white; box-shadow: 0 0 15px rgba(59, 130, 246, 0.5); }
.step-item.completed .step-icon { background: #10b981; color: white; }
.step-label { font-size: 0.85rem; font-weight: 600; color: var(--text-main); text-transform: uppercase; letter-spacing: 0.05em; text-align: center; }
.step-line {
  position: absolute; top: 20px; left: calc(50% + 20px); right: calc(-50% + 20px);
  height: 2px; background: var(--border-color); z-index: 0;
}
.step-item:last-child .step-line { display: none; }
.step-item.completed .step-line { background: #10b981; }

.split-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
.list-panel, .form-panel { background: var(--bg-surface); border-radius: 12px; border: 1px solid var(--border-color); padding: 1.5rem; }
.selectable-card {
  padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color); margin-bottom: 1rem; cursor: pointer;
  transition: all 0.2s ease; background: var(--bg-primary); display: flex; justify-content: space-between; align-items: center;
}
.selectable-card:hover { border-color: #3b82f6; }
.selectable-card.selected { border-color: #3b82f6; background: rgba(59, 130, 246, 0.1); }

.dashed-card {
  border: 2px dashed rgba(255,255,255,0.2); border-radius: 12px; padding: 2rem; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; transition: all 0.3s ease; text-align: center; height: 100%;
}
.dashed-card:hover { border-color: #38bdf8; background: rgba(56,189,248,0.05); transform: translateY(-3px); }
.dashed-icon { width: 64px; height: 64px; border-radius: 50%; background: rgba(56,189,248,0.1); color: #38bdf8; display: flex; align-items: center; justify-content: center; margin-bottom: 1rem; transition: all 0.3s ease; }

.course-cards-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1.5rem; }

/* Custom AI Badge Animation */
@keyframes pulseGlow {
  0% { box-shadow: 0 0 0 0 rgba(139, 92, 246, 0.4); }
  70% { box-shadow: 0 0 0 15px rgba(139, 92, 246, 0); }
  100% { box-shadow: 0 0 0 0 rgba(139, 92, 246, 0); }
}
.ai-generator-card:hover .dashed-icon {
  background: rgba(139, 92, 246, 0.1);
  color: #8b5cf6;
  border-color: #8b5cf6;
  animation: pulseGlow 2s infinite;
}
.ai-generator-card:hover {
  border-color: #8b5cf6; background: rgba(139, 92, 246, 0.05);
}

.curriculum-tabs { display: flex; gap: 0.5rem; border-bottom: 1px solid var(--border-color); padding-bottom: 1rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
.curriculum-tab { padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; font-size: 0.9rem; font-weight: 500; transition: all 0.2s; color: var(--text-muted); }
.curriculum-tab.active { background: #3b82f6; color: white; }
.curriculum-tab:hover:not(.active) { background: var(--border-color); color: var(--text-main); }

.tree-card { background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 8px; margin-bottom: 1rem; overflow: hidden; }
.tree-header { padding: 1rem; display: flex; justify-content: space-between; align-items: center; cursor: pointer; background: rgba(255,255,255,0.02); }
.tree-content { padding: 1rem; border-top: 1px solid var(--border-color); display: flex; flex-direction: column; gap: 1rem; }
.sub-tree-card { background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 6px; margin-bottom: 0.5rem; overflow: hidden;}
.sub-tree-header { padding: 0.75rem 1rem; display: flex; justify-content: space-between; align-items: center; cursor: pointer; }

/* Dark Theme Pagination Controls */
.dark-pagination { display: flex; justify-content: center; align-items: center; gap: 8px; margin-top: 24px; width: 100%; grid-column: 1 / -1; padding-top: 1rem; border-top: 1px dashed var(--border-color); }
.dark-page-btn { background: var(--bg-primary); border: 1px solid var(--border-color); color: var(--text-muted); padding: 6px 12px; border-radius: 6px; cursor: pointer; transition: all 0.2s; font-size: 13px; font-weight: 600; }
.dark-page-btn:hover:not(:disabled) { background: var(--bg-surface); color: white; border-color: rgba(255,255,255,0.2); }
.dark-page-btn.active { background: #3b82f6; color: white; border-color: #3b82f6; }
.dark-page-btn:disabled { opacity: 0.5; cursor: not-allowed; }
`;

const SuperAdminContent = () => {
  const adminRole = localStorage.getItem("adminRole");
  const isAdmin = false;

  // Stepper State
  const [activeStep, setActiveStep] = useState(1);
  const [selections, setSelections] = useState({ department: null, category: null, domain: null, course: null });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  
  useEffect(() => {
    setCurrentPage(1); // Reset page on step change
  }, [activeStep]);

  const renderDarkPagination = (total, current, setCurrent) => {
    if (total <= 1) return null;
    return (
      <div className="pagination-container">
        <button onClick={() => setCurrent(p => Math.max(1, p - 1))} disabled={current === 1} className="page-btn">Prev</button>
        {Array.from({ length: total }, (_, i) => i + 1).map(page => (
          <button key={page} onClick={() => setCurrent(page)} className={`page-btn ${current === page ? 'active' : ''}`}>{page}</button>
        ))}
        <button onClick={() => setCurrent(p => Math.min(total, p + 1))} disabled={current === total} className="page-btn">Next</button>
      </div>
    );
  };

  // Data State
  const [data, setData] = useState({ departments: [], categories: [], domains: [], courses: [] });
  const [courseDetails, setCourseDetails] = useState(null);
  
  // UI State
  const [loading, setLoading] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({});
  const [expandedModules, setExpandedModules] = useState({});
  const [expandedSubModules, setExpandedSubModules] = useState({});
  
  // Curriculum Form State
  const [curriculumTab, setCurriculumTab] = useState('module'); // module, subModule, video, assignment, finalAssignment
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiCourseName, setAiCourseName] = useState('');

  const matchId = (itemField, targetId) => {
    if (!itemField) return false;
    if (typeof itemField === 'string') return itemField === targetId;
    return itemField._id === targetId || itemField.id === targetId;
  };

  const fetchLevelData = async (level, endpoint, filterFn) => {
    setLoading(true);
    try {
      const url = endpoint.includes('?') ? `${endpoint}&t=${Date.now()}` : `${endpoint}?t=${Date.now()}`;
      const res = await api.get(url);
      let fetched = res.data.data || res.data || [];
      if (filterFn) fetched = fetched.filter(filterFn);
      setData(prev => ({ ...prev, [level]: fetched }));
    } catch (err) {
      console.error(`Failed to fetch ${level}`, err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourseDetails = async (courseId) => {
    setLoadingDetails(true);
    try {
      const res = await api.get(`/content/courses/${courseId}?t=${Date.now()}`);
      setCourseDetails(res.data.data || res.data || null);
    } catch (err) {
      console.error('Failed to fetch course details', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  // Initial fetch for Admins & Step 1
  useEffect(() => {
    if (isAdmin) {
      fetchLevelData('courses', '/content/courses');
    } else {
      fetchLevelData('departments', '/hierarchy/departments');
    }
  }, [isAdmin]);

  // Handle Stepper Transitions & Fetching
  useEffect(() => {
    if (isAdmin) return;
    
    if (activeStep === 2 && selections.department) {
      fetchLevelData('categories', '/hierarchy/categories', (c) => matchId(c.departmentId, selections.department._id));
    } else if (activeStep === 3 && selections.category) {
      fetchLevelData('domains', '/hierarchy/domains', (d) => matchId(d.categoryId, selections.category._id));
    } else if (activeStep === 4 && selections.domain) {
      fetchLevelData('courses', '/content/courses', (c) => matchId(c.domainId, selections.domain._id));
    } else if (activeStep === 5 && selections.course) {
      fetchCourseDetails(selections.course._id);
    }
  }, [activeStep, selections, isAdmin]);

  const handleSelection = (level, item, nextStep) => {
    setSelections(prev => ({ ...prev, [level]: item }));
    setError(''); setSuccess(''); setFormData({});
    setActiveStep(nextStep);
  };

  const handleCreateSubmit = async (e, endpoint, payload, currentLevelName, onSuccess) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      await api.post(endpoint, payload);
      setSuccess('Created successfully!');
      setFormData({});
      
      // Re-fetch current level to show new item
      if (currentLevelName === 'departments') {
        fetchLevelData('departments', '/hierarchy/departments');
      } else if (currentLevelName === 'categories') {
        fetchLevelData('categories', '/hierarchy/categories', (c) => matchId(c.departmentId, selections.department._id));
      } else if (currentLevelName === 'domains') {
        fetchLevelData('domains', '/hierarchy/domains', (d) => matchId(d.categoryId, selections.category._id));
      } else if (currentLevelName === 'courses') {
        fetchLevelData('courses', '/content/courses', (c) => matchId(c.domainId, selections.domain._id));
      } else if (currentLevelName === 'curriculum') {
        fetchCourseDetails(selections.course._id);
      }

      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Creation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAiCourseGenerate = async (e, onSuccess) => {
    e.preventDefault();
    if (!aiCourseName) { setError('Please provide a course name'); return; }
    
    setIsAiGenerating(true); setError(''); setSuccess('');
    try {
      await api.post('/ai/generate-course', {
        courseName: aiCourseName,
        domainId: selections.domain._id
      });
      setSuccess('AI Course generated successfully!');
      setAiCourseName('');
      fetchLevelData('courses', '/content/courses', (c) => matchId(c.domainId, selections.domain._id));
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'AI Generation failed');
    } finally {
      setIsAiGenerating(false);
    }
  };

  const toggleModule = (id) => setExpandedModules(p => ({ ...p, [id]: !p[id] }));
  const toggleSubModule = (id) => setExpandedSubModules(p => ({ ...p, [id]: !p[id] }));

  // Shared Form Change Handler
  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'number' ? Number(value) : value }));
  };

  // ---------------------------------------------------------
  // RENDER: STANDARD ADMIN VIEW (Course Syllabus Explorer)
  // ---------------------------------------------------------
  if (isAdmin) {
    return (
      <div className="admin-content" style={{ padding: "2rem" }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
            {selections.course ? '📖 Course Syllabus Explorer' : '📚 Available Courses'}
          </h2>
          {selections.course && (
            <button 
              onClick={() => { setSelections(p => ({...p, course: null})); setCourseDetails(null); }}
              className="btn btn-outline"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid var(--border-color)', color: 'var(--text-main)' }}
            >
              ← Back to Courses List
            </button>
          )}
        </div>
        
        {selections.course ? (
          <div>
            {loadingDetails ? (
              <div style={{ color: 'var(--text-muted)', padding: '2rem', textAlign: 'center' }}>Loading course syllabus structure...</div>
            ) : courseDetails ? (
              <SyllabusPreview courseDetails={courseDetails} expandedModules={expandedModules} expandedSubModules={expandedSubModules} toggleModule={toggleModule} toggleSubModule={toggleSubModule} />
            ) : (
              <div style={{ color: '#ef4444', padding: '2rem', textAlign: 'center' }}>Failed to load course details. Please try again.</div>
            )}
          </div>
        ) : (
          <div className="glass-card" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '1rem' }}>Course Name</th>
                  <th style={{ padding: '1rem' }}>Instructor</th>
                  <th style={{ padding: '1rem' }}>Duration</th>
                  <th style={{ padding: '1rem' }}>Status</th>
                  <th style={{ padding: '1rem' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.courses.map((course) => (
                  <tr key={course._id} style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-main)' }}>
                    <td style={{ padding: '1rem', fontWeight: '600', color: 'var(--text-main)' }}>{course.name}</td>
                    <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{course.instructor || 'N/A'}</td>
                    <td style={{ padding: '1rem' }}>{course.duration || 'N/A'}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '12px', background: course.status === 'published' ? '#dcfce7' : '#fef3c7', color: course.status === 'published' ? '#15803d' : '#b45309' }}>
                        {course.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <button onClick={() => { setSelections(p => ({...p, course})); fetchCourseDetails(course._id); }} className="btn" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                        Explore Syllabus
                      </button>
                    </td>
                  </tr>
                ))}
                {data.courses.length === 0 && (
                  <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No courses found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // ---------------------------------------------------------
  // RENDER: SUPER ADMIN VIEW (Stepper Flow)
  // ---------------------------------------------------------
  const steps = [
    { id: 1, label: 'Department', icon: <Layers size={20} /> },
    { id: 2, label: 'Category', icon: <Target size={20} /> },
    { id: 3, label: 'Domain', icon: <CheckSquare size={20} /> },
    { id: 4, label: 'Course', icon: <BookOpen size={20} /> },
    { id: 5, label: 'Curriculum', icon: <PenTool size={20} /> }
  ];

  return (
    <>
      <style>{stepperStyles}</style>
      <div className="admin-content" style={{ padding: "2rem" }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 2rem 0' }}>Content Hierarchy Manager</h2>
        
        {/* Stepper Progress Indicator */}
        <div className="stepper-container">
          {steps.map((step) => (
            <div 
              key={step.id} 
              className={`step-item ${activeStep === step.id ? 'active' : ''} ${activeStep > step.id ? 'completed' : ''}`}
              onClick={() => {
                if (step.id < activeStep) setActiveStep(step.id);
              }}
            >
              <div className="step-line" />
              <div className="step-icon">
                {activeStep > step.id ? <CheckCircle size={20} /> : step.icon}
              </div>
              <span className="step-label">{step.label}</span>
            </div>
          ))}
        </div>

        {error && <div style={{ color: '#ef4444', marginBottom: '1rem', padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '4px' }}>{error}</div>}
        {success && <div style={{ color: '#10b981', marginBottom: '1rem', padding: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '4px' }}>{success}</div>}

        {/* Helper function to render premium UI for Steps 1-3 */}
        {(() => {
          // Pagination variables
          const indexOfLastItem = currentPage * itemsPerPage;
          const indexOfFirstItem = indexOfLastItem - itemsPerPage;

          const renderListAndForm = (levelKey, levelLabel, endpoint, parentKey, IconComponent) => {
            const items = data[levelKey] || [];
            const sortedItems = [...items].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
            const currentItems = sortedItems.slice(indexOfFirstItem, indexOfLastItem);
            const totalPages = Math.ceil(sortedItems.length / itemsPerPage);
            
            return (
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                {/* LEFT: Existing Items Grid */}
                <div>
                  <h4 style={{ color: 'var(--text-main)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem' }}>
                    <IconComponent size={20} color="#8b5cf6" />
                    Select {levelLabel}
                    {parentKey !== 'department' && selections[parentKey] && (
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 'normal', marginLeft: '0.5rem' }}>
                        in {selections[parentKey].name}
                      </span>
                    )}
                  </h4>
                  
                  {loading && <p style={{ color: 'var(--text-muted)' }}>Loading {levelLabel.toLowerCase()}s...</p>}
                  {!loading && items.length === 0 ? (
                    <div style={{ padding: '3rem', textAlign: 'center', background: 'var(--bg-primary)', borderRadius: '12px', border: '1px dashed rgba(148, 163, 184, 0.3)' }}>
                      <IconComponent size={40} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
                      <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>No {levelLabel.toLowerCase()}s found.</p>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>Create your first {levelLabel.toLowerCase()} using the form.</p>
                    </div>
                  ) : (
                    <>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
                        {currentItems.map(item => (
                          <div 
                            key={item._id} 
                            onClick={() => handleSelection(levelKey === 'departments' ? 'department' : levelKey === 'categories' ? 'category' : 'domain', item, activeStep + 1)}
                            style={{ 
                              padding: '1.5rem', 
                              background: selections[levelKey === 'departments' ? 'department' : levelKey === 'categories' ? 'category' : 'domain']?._id === item._id ? 'var(--bg-primary)' : 'var(--bg-surface)',
                              border: `1px solid ${selections[levelKey === 'departments' ? 'department' : levelKey === 'categories' ? 'category' : 'domain']?._id === item._id ? '#8b5cf6' : 'var(--border-color)'}`,
                              borderRadius: '12px',
                              cursor: 'pointer',
                              transition: 'all 0.3s ease',
                              boxShadow: selections[levelKey === 'departments' ? 'department' : levelKey === 'categories' ? 'category' : 'domain']?._id === item._id ? '0 4px 20px rgba(139, 92, 246, 0.15)' : 'none',
                              position: 'relative',
                              overflow: 'hidden'
                            }}
                            onMouseEnter={(e) => {
                              if (selections[levelKey === 'departments' ? 'department' : levelKey === 'categories' ? 'category' : 'domain']?._id !== item._id) e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.5)';
                            }}
                            onMouseLeave={(e) => {
                              if (selections[levelKey === 'departments' ? 'department' : levelKey === 'categories' ? 'category' : 'domain']?._id !== item._id) e.currentTarget.style.borderColor = 'var(--border-color)';
                            }}
                          >
                            {selections[levelKey === 'departments' ? 'department' : levelKey === 'categories' ? 'category' : 'domain']?._id === item._id && (
                              <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
                                <CheckCircle size={18} color="#8b5cf6" />
                              </div>
                            )}
                            <h5 style={{ color: 'var(--text-main)', fontSize: '1.1rem', marginBottom: '0.5rem', fontWeight: '600' }}>{item.name}</h5>
                            {item.description && (
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                {item.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                      {renderDarkPagination(totalPages, currentPage, setCurrentPage)}
                    </>
                  )}
                </div>
                
                {/* RIGHT: Create Form Panel */}
                <div>
                  <div style={{ 
                    background: 'var(--bg-surface)', 
                    padding: '1.5rem', 
                    borderRadius: '16px', 
                    border: '1px solid var(--border-color)',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
                  }}>
                    <h4 style={{ color: 'var(--text-main)', marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Plus size={18} color="#10b981" /> Create {levelLabel}
                    </h4>
                    <form onSubmit={(e) => {
                      let payload = { ...formData };
                      if (levelKey === 'categories') payload.departmentId = selections.department._id;
                      if (levelKey === 'domains') payload.categoryId = selections.category._id;
                      handleCreateSubmit(e, endpoint, payload, levelKey);
                    }} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                      <div>
                        <label className="form-label" style={{ color: 'var(--text-main)', fontSize: '0.9rem', marginBottom: '0.5rem', display: 'block' }}>Name</label>
                        <input type="text" name="name" onChange={handleChange} value={formData.name || ''} required className="input-field" placeholder={`e.g. New ${levelLabel}`} style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', padding: '0.8rem', borderRadius: '8px', color: 'var(--text-main)', width: '100%' }} />
                      </div>
                      <div>
                        <label className="form-label" style={{ color: 'var(--text-main)', fontSize: '0.9rem', marginBottom: '0.5rem', display: 'block' }}>Description (Optional)</label>
                        <textarea name="description" onChange={handleChange} value={formData.description || ''} className="input-field" placeholder="Add a short description..." rows="3" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', padding: '0.8rem', borderRadius: '8px', color: 'var(--text-main)', width: '100%', resize: 'none' }} />
                      </div>
                      <button type="submit" className="btn" disabled={loading} style={{ 
                        background: 'linear-gradient(90deg, #8b5cf6 0%, #6d28d9 100%)', 
                        color: 'white', 
                        padding: '0.8rem', 
                        borderRadius: '8px', 
                        fontWeight: '600',
                        border: 'none',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        marginTop: '0.5rem',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '0.5rem',
                        boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
                      }}>
                        <Plus size={18} /> {loading ? 'Saving...' : `Add ${levelLabel}`}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            );
          };

          return (
            <>
              {/* STEP 1: DEPARTMENT */}
              {activeStep === 1 && renderListAndForm('departments', 'Department', '/hierarchy/departments', 'department', Building2)}

              {/* STEP 2: CATEGORY */}
              {activeStep === 2 && renderListAndForm('categories', 'Category', '/hierarchy/categories', 'department', FolderTree)}

              {/* STEP 3: DOMAIN */}
              {activeStep === 3 && renderListAndForm('domains', 'Domain', '/hierarchy/domains', 'category', Network)}
            </>
          );
        })()}

        {/* STEP 4: COURSE */}
        {activeStep === 4 && (
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1.5rem' }}>
            <h3 style={{ color: 'var(--text-main)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BookOpen size={20} color="#3b82f6" /> Courses in {selections.domain.name}
            </h3>
            
            <div className="course-cards-grid">
              {/* Manual Course Creation */}
              <div className="dashed-card" onClick={() => setCurriculumTab('course_manual')}>
                <div className="dashed-icon"><Plus size={32} /></div>
                <h4 style={{ color: 'var(--text-main)', margin: '0 0 0.5rem 0' }}>Manual Course Create</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>Start from scratch</p>
              </div>

              {/* AI Course Creation */}
              <div className="dashed-card ai-generator-card" onClick={() => setCurriculumTab('course_ai')}>
                <div className="dashed-icon"><Wand2 size={32} /></div>
                <h4 style={{ color: 'var(--text-main)', margin: '0 0 0.5rem 0' }}>AI Course Generator</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>Generate syllabus automatically</p>
              </div>

              {/* Existing Courses List */}
              {(() => {
                const sortedCourses = [...data.courses].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
                const indexOfLastCourse = currentPage * itemsPerPage;
                const indexOfFirstCourse = indexOfLastCourse - itemsPerPage;
                const currentCourses = sortedCourses.slice(indexOfFirstCourse, indexOfLastCourse);
                const totalCoursePages = Math.ceil(sortedCourses.length / itemsPerPage);

                return (
                  <>
                    {currentCourses.map(course => (
                      <div key={course._id} className="selectable-card" style={{ flexDirection: 'column', alignItems: 'flex-start', margin: 0, height: '100%' }} onClick={() => handleSelection('course', course, 5)}>
                        <div style={{ marginBottom: '1rem', width: '100%' }}>
                          <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '1.1rem', marginBottom: '0.25rem' }}>{course.name}</div>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{course.description?.substring(0, 60)}...</div>
                        </div>
                        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                          <span style={{ fontSize: '11px', fontWeight: 700, padding: '4px 8px', borderRadius: '4px', background: 'var(--border-color)', color: 'var(--text-main)' }}>{course.duration || 'N/A'}</span>
                          <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.8rem' }}>Manage</button>
                        </div>
                      </div>
                    ))}
                    {renderDarkPagination(totalCoursePages, currentPage, setCurrentPage)}
                  </>
                );
              })()}
            </div>

            {/* In-line forms for Step 4 */}
            {curriculumTab === 'course_manual' && (
              <div style={{ marginTop: '2rem', background: 'var(--bg-surface)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border-color)', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
                <h4 style={{ color: 'var(--text-main)', marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Plus size={20} color="#10b981" /> Create Manual Course
                </h4>
                <form onSubmit={(e) => handleCreateSubmit(e, '/content/courses', { ...formData, domainId: selections.domain._id, status: 'draft' }, 'courses', () => setCurriculumTab(''))} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label className="form-label" style={{ color: 'var(--text-main)', fontSize: '0.9rem', marginBottom: '0.5rem', display: 'block' }}>Course Name</label>
                    <input type="text" name="name" onChange={handleChange} required className="input-field" placeholder="e.g. Advanced React Patterns" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', padding: '0.8rem', borderRadius: '8px', color: 'var(--text-main)', width: '100%' }} />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label className="form-label" style={{ color: 'var(--text-main)', fontSize: '0.9rem', marginBottom: '0.5rem', display: 'block' }}>Description</label>
                    <textarea name="description" onChange={handleChange} required className="input-field" placeholder="What will students learn?" rows="3" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', padding: '0.8rem', borderRadius: '8px', color: 'var(--text-main)', width: '100%', resize: 'none' }} />
                  </div>
                  <div>
                    <label className="form-label" style={{ color: 'var(--text-main)', fontSize: '0.9rem', marginBottom: '0.5rem', display: 'block' }}>Duration</label>
                    <input type="text" name="duration" onChange={handleChange} required className="input-field" placeholder="e.g. 4 Weeks" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', padding: '0.8rem', borderRadius: '8px', color: 'var(--text-main)', width: '100%' }} />
                  </div>
                  <div>
                    <label className="form-label" style={{ color: 'var(--text-main)', fontSize: '0.9rem', marginBottom: '0.5rem', display: 'block' }}>Instructor</label>
                    <input type="text" name="instructor" onChange={handleChange} required className="input-field" placeholder="Instructor Name" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', padding: '0.8rem', borderRadius: '8px', color: 'var(--text-main)', width: '100%' }} />
                  </div>
                  <div style={{ gridColumn: '1 / -1', marginTop: '1rem', display: 'flex', gap: '1rem' }}>
                    <button type="submit" className="btn" disabled={loading} style={{ background: 'linear-gradient(90deg, #8b5cf6 0%, #6d28d9 100%)', color: 'white', padding: '0.8rem 1.5rem', borderRadius: '8px', fontWeight: '600', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)' }}>
                      <Plus size={18} /> {loading ? 'Creating...' : 'Create Course'}
                    </button>
                    <button type="button" className="btn btn-outline" style={{ padding: '0.8rem 1.5rem', background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-main)', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }} onClick={() => setCurriculumTab('')}>Cancel</button>
                  </div>
                </form>
              </div>
            )}

            {curriculumTab === 'course_ai' && (
              <div style={{ marginTop: '2rem', background: 'var(--bg-surface)', padding: '2rem', borderRadius: '16px', border: '1px solid rgba(139, 92, 246, 0.3)', boxShadow: '0 10px 30px rgba(139, 92, 246, 0.1)' }}>
                <h4 style={{ color: 'var(--text-main)', marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Wand2 size={20} color="#8b5cf6" /> Generate AI Course
                </h4>
                <form onSubmit={(e) => handleAiCourseGenerate(e, () => setCurriculumTab(''))} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div>
                    <label className="form-label" style={{ color: 'var(--text-main)', fontSize: '0.9rem', marginBottom: '0.5rem', display: 'block' }}>Course Topic / Name</label>
                    <input type="text" value={aiCourseName} onChange={(e) => setAiCourseName(e.target.value)} required className="input-field" placeholder="e.g. Advanced AI Integration" style={{ background: 'var(--bg-primary)', border: '1px solid rgba(139, 92, 246, 0.3)', padding: '1rem', borderRadius: '8px', color: 'var(--text-main)', width: '100%', fontSize: '1.1rem' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button type="submit" className="btn" disabled={isAiGenerating} style={{ background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)', color: 'white', padding: '0.8rem 1.5rem', borderRadius: '8px', fontWeight: '600', border: 'none', cursor: isAiGenerating ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)' }}>
                      <Wand2 size={18} /> {isAiGenerating ? 'Generating Curriculum...' : 'Generate with AI'}
                    </button>
                    <button type="button" className="btn btn-outline" style={{ padding: '0.8rem 1.5rem', background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-main)', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }} onClick={() => setCurriculumTab('')}>Cancel</button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* STEP 5: CURRICULUM MANAGEMENT */}
        {activeStep === 5 && courseDetails && (
          <div className="split-layout">
            <div className="form-panel">
              <h3 style={{ color: 'var(--text-main)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PenTool size={20} color="#3b82f6" /> Curriculum Builder
              </h3>
              
              <div className="curriculum-tabs">
                <div className={`curriculum-tab ${curriculumTab === 'module' ? 'active' : ''}`} onClick={() => setCurriculumTab('module')}>Module</div>
                <div className={`curriculum-tab ${curriculumTab === 'subModule' ? 'active' : ''}`} onClick={() => setCurriculumTab('subModule')}>Sub-Module</div>
                <div className={`curriculum-tab ${curriculumTab === 'video' ? 'active' : ''}`} onClick={() => setCurriculumTab('video')}>Video</div>
                <div className={`curriculum-tab ${curriculumTab === 'assignment' ? 'active' : ''}`} onClick={() => setCurriculumTab('assignment')}>Assignment</div>
                <div className={`curriculum-tab ${curriculumTab === 'finalAssignment' ? 'active' : ''}`} onClick={() => setCurriculumTab('finalAssignment')}>Final Exam</div>
              </div>

              <div style={{ marginTop: '1.5rem', background: 'var(--bg-surface)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)', boxShadow: '0 8px 20px rgba(0,0,0,0.15)' }}>
                {curriculumTab === 'module' && (
                  <form onSubmit={(e) => handleCreateSubmit(e, '/content/modules', { ...formData, courseId: courseDetails._id }, 'curriculum')} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                    <h4 style={{ color: 'var(--text-main)', margin: 0, fontSize: '1.1rem' }}>Add Module</h4>
                    <div><label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Module Name</label><input type="text" name="name" onChange={handleChange} required placeholder="e.g. Introduction to React" style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white' }} /></div>
                    <div><label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Order</label><input type="number" name="order" onChange={handleChange} required placeholder="e.g. 1" style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white' }} /></div>
                    <button type="submit" disabled={loading} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '0.75rem', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', marginTop: '0.5rem' }}>Add Module</button>
                  </form>
                )}

                {curriculumTab === 'subModule' && (
                  <form onSubmit={(e) => handleCreateSubmit(e, '/content/sub-modules', formData, 'curriculum')} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                    <h4 style={{ color: 'var(--text-main)', margin: 0, fontSize: '1.1rem' }}>Add Sub-Module</h4>
                    <div>
                      <label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Select Module</label>
                      <select name="moduleId" onChange={handleChange} required style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white' }}>
                        <option value="">-- Select Module --</option>
                        {courseDetails.modules?.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
                      </select>
                    </div>
                    <div><label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Sub-Module Name</label><input type="text" name="name" onChange={handleChange} required placeholder="e.g. JSX Fundamentals" style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white' }} /></div>
                    <div><label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Order</label><input type="number" name="order" onChange={handleChange} required placeholder="e.g. 1" style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white' }} /></div>
                    <button type="submit" disabled={loading} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '0.75rem', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', marginTop: '0.5rem' }}>Add Sub-Module</button>
                  </form>
                )}

                {curriculumTab === 'video' && (
                  <form onSubmit={(e) => handleCreateSubmit(e, '/content/videos', formData, 'curriculum')} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                    <h4 style={{ color: 'var(--text-main)', margin: 0, fontSize: '1.1rem' }}>Add Video Lesson</h4>
                    <div>
                      <label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Select Sub-Module</label>
                      <select name="subModuleId" onChange={handleChange} required style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white' }}>
                        <option value="">-- Select Sub-Module --</option>
                        {courseDetails.modules?.flatMap(m => m.subModules || []).map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                      </select>
                    </div>
                    <div><label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Video Title</label><input type="text" name="title" onChange={handleChange} required placeholder="e.g. Getting Started with JSX" style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white' }} /></div>
                    <div><label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Video URL / Link</label><input type="text" name="videoUrl" onChange={handleChange} required placeholder="https://youtube.com/..." style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white' }} /></div>
                    <div><label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Duration</label><input type="text" name="duration" onChange={handleChange} placeholder="e.g. 15:00" style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white' }} /></div>
                    <button type="submit" disabled={loading} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '0.75rem', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', marginTop: '0.5rem' }}>Add Video Lesson</button>
                  </form>
                )}

                {curriculumTab === 'assignment' && (
                  <form onSubmit={(e) => handleCreateSubmit(e, '/content/assignments', formData, 'curriculum')} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                    <h4 style={{ color: 'var(--text-main)', margin: 0, fontSize: '1.1rem' }}>Add Assignment</h4>
                    <div>
                      <label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Select Module</label>
                      <select name="moduleId" onChange={handleChange} required style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white' }}>
                        <option value="">-- Select Module --</option>
                        {courseDetails.modules?.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
                      </select>
                    </div>
                    <div><label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Assignment Title</label><input type="text" name="title" onChange={handleChange} required placeholder="e.g. Build a Todo App" style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white' }} /></div>
                    <div><label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Description</label><textarea name="description" onChange={handleChange} required rows="3" placeholder="Provide instructions..." style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white', resize: 'none' }} /></div>
                    <div><label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Max Marks</label><input type="number" name="maxMarks" onChange={handleChange} required placeholder="e.g. 100" style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white' }} /></div>
                    <button type="submit" disabled={loading} style={{ background: '#f59e0b', color: 'white', border: 'none', padding: '0.75rem', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', marginTop: '0.5rem' }}>Add Assignment</button>
                  </form>
                )}

                {curriculumTab === 'finalAssignment' && (
                  <form onSubmit={(e) => handleCreateSubmit(e, '/content/final-assignments', { ...formData, courseId: courseDetails._id }, 'curriculum')} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                    <h4 style={{ color: 'var(--text-main)', margin: 0, fontSize: '1.1rem' }}>Add Final Exam</h4>
                    <div><label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Final Exam Title</label><input type="text" name="title" onChange={handleChange} required placeholder="e.g. React Certification Exam" style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white' }} /></div>
                    <div><label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Description</label><textarea name="description" onChange={handleChange} required rows="3" placeholder="Provide exam instructions..." style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white', resize: 'none' }} /></div>
                    <div><label style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Max Marks</label><input type="number" name="maxMarks" onChange={handleChange} required placeholder="e.g. 100" style={{ width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'white' }} /></div>
                    <button type="submit" disabled={loading} style={{ background: '#10b981', color: 'white', border: 'none', padding: '0.75rem', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', marginTop: '0.5rem' }}>Add Final Exam</button>
                  </form>
                )}
              </div>
            </div>

            <div className="list-panel" style={{ maxHeight: '80vh', overflowY: 'auto' }}>
              <h3 style={{ color: 'var(--text-main)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Layers size={20} color="#10b981" /> Live Syllabus Preview
              </h3>
              <SyllabusPreview courseDetails={courseDetails} expandedModules={expandedModules} expandedSubModules={expandedSubModules} toggleModule={toggleModule} toggleSubModule={toggleSubModule} />
            </div>
          </div>
        )}
      </div>
    </>
  );
};

// Extracted Sub-component for Syllabus Preview (Reused in both views)
const SyllabusPreview = ({ courseDetails, expandedModules, expandedSubModules, toggleModule, toggleSubModule }) => (
  <div className="glass-card" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', padding: '2rem', borderRadius: '12px' }}>
    <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
      <h3 style={{ color: '#38bdf8', fontSize: '1.75rem', margin: '0 0 0.5rem 0', fontWeight: 700 }}>{courseDetails.name}</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '1rem', margin: '0 0 1rem 0', lineHeight: 1.5 }}>{courseDetails.description}</p>
      <div style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
        <div>⏱️ <strong>Duration:</strong> {courseDetails.duration || 'N/A'}</div>
        <div>👤 <strong>Instructor:</strong> {courseDetails.instructor || 'N/A'}</div>
        <div>🏷️ <strong>Status:</strong> <span style={{ color: courseDetails.status === 'published' ? '#10b981' : '#f59e0b', textTransform: 'uppercase', fontWeight: 700 }}>{courseDetails.status}</span></div>
      </div>
    </div>

    <h4 style={{ color: 'var(--text-main)', fontSize: '1.25rem', margin: '0 0 1rem 0', fontWeight: 600 }}>Syllabus Hierarchy</h4>
    
    {courseDetails.modules && courseDetails.modules.length > 0 ? (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {courseDetails.modules.sort((a, b) => a.order - b.order).map((mod) => {
          const isModExpanded = !!expandedModules[mod._id];
          return (
            <div key={mod._id} className="tree-card">
              <div onClick={() => toggleModule(mod._id)} className="tree-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontSize: '1.2rem' }}>📁</span>
                  <span style={{ color: 'var(--text-main)', fontWeight: 600, fontSize: '1.1rem' }}>Module {mod.order}: {mod.name}</span>
                </div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{isModExpanded ? '▼ Collapse' : '▲ Expand'}</span>
              </div>

              {isModExpanded && (
                <div className="tree-content">
                  {/* Submodules */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingLeft: '1rem' }}>
                    <h5 style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: '0 0 0.5rem 0', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>Sub-Modules & Lessons</h5>
                    
                    {mod.subModules && mod.subModules.length > 0 ? (
                      mod.subModules.sort((a, b) => a.order - b.order).map((sub) => {
                        const isSubExpanded = !!expandedSubModules[sub._id];
                        return (
                          <div key={sub._id} className="sub-tree-card">
                            <div onClick={() => toggleSubModule(sub._id)} className="sub-tree-header">
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span>📄</span>
                                <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>{sub.name}</span>
                              </div>
                              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{isSubExpanded ? '▼' : '▲'}</span>
                            </div>

                            {isSubExpanded && (
                              <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.1)' }}>
                                {sub.videos && sub.videos.length > 0 ? (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    {sub.videos.map((vid) => (
                                      <div key={vid._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-primary)', padding: '0.75rem 1rem', borderRadius: '4px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                          <span>▶️</span>
                                          <span style={{ color: 'var(--text-main)', fontSize: '0.9rem' }}>{vid.title}</span>
                                        </div>
                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>⏱️ {vid.duration || 'N/A'}</span>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic' }}>No video lessons uploaded.</div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>No sub-modules found.</div>
                    )}
                  </div>

                  {/* Assignments */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingLeft: '1rem', marginTop: '0.5rem' }}>
                    <h5 style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: '0 0 0.5rem 0', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>Assignments</h5>
                    {mod.assignments && mod.assignments.length > 0 ? (
                      mod.assignments.map((asm) => (
                        <div key={asm._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.2)', padding: '0.75rem 1rem', borderRadius: '6px' }}>
                          <div>
                            <div style={{ color: '#f59e0b', fontWeight: 600, fontSize: '0.9rem' }}>📝 {asm.title}</div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{asm.description}</div>
                          </div>
                          <span style={{ color: '#f59e0b', fontWeight: 700, fontSize: '0.85rem' }}>💯 Max Marks: {asm.maxMarks}</span>
                        </div>
                      ))
                    ) : (
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>No assignments assigned to this module.</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {courseDetails.finalAssignments && courseDetails.finalAssignments.length > 0 && (
          <div style={{ marginTop: '1rem', borderTop: '1px dashed var(--border-color)', paddingTop: '1rem' }}>
            <h5 style={{ color: 'var(--text-main)', fontSize: '1.1rem', margin: '0 0 1rem 0', fontWeight: 600 }}>Final Examinations</h5>
            {courseDetails.finalAssignments.map(fa => (
              <div key={fa._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '1rem', borderRadius: '8px' }}>
                <div>
                  <div style={{ color: '#10b981', fontWeight: 600, fontSize: '1rem' }}>🏆 {fa.title}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>{fa.description}</div>
                </div>
                <span style={{ color: '#10b981', fontWeight: 700, fontSize: '1rem' }}>💯 Max Marks: {fa.maxMarks}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    ) : (
      <div style={{ color: 'var(--text-muted)', padding: '1rem', fontStyle: 'italic' }}>This course has no modules configured yet.</div>
    )}
  </div>
);

export default SuperAdminContent;

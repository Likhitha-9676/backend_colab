import React, { useState, useEffect } from 'react';
import { BookOpen } from 'lucide-react';
import api from '../../api/apiClient';

const AdminContent = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [activeCourse, setActiveCourse] = useState(null);
  const [courseDetails, setCourseDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [expandedModules, setExpandedModules] = useState({});
  const [expandedSubModules, setExpandedSubModules] = useState({});

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/content/courses?t=' + Date.now());
      setCourses(res.data.data || res.data || []);
    } catch (err) {
      console.error(err);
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
      console.error(err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleCourseClick = (course) => {
    setActiveCourse(course);
    fetchCourseDetails(course._id);
  };

  const toggleModule = (id) => setExpandedModules(prev => ({ ...prev, [id]: !prev[id] }));
  const toggleSubModule = (id) => setExpandedSubModules(prev => ({ ...prev, [id]: !prev[id] }));

  // Pagination Logic
  const sortedCourses = [...courses].sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentCourses = sortedCourses.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedCourses.length / itemsPerPage);

  const renderPagination = (total, current, setCurrent) => {
    if (total <= 1) return null;
    return (
      <div className="pagination-container" style={{ gridColumn: '1 / -1' }}>
        <button onClick={() => setCurrent(p => Math.max(1, p - 1))} disabled={current === 1} className="page-btn">Prev</button>
        {Array.from({ length: total }, (_, i) => i + 1).map(page => (
          <button key={page} onClick={() => setCurrent(page)} className={`page-btn ${current === page ? 'active' : ''}`}>{page}</button>
        ))}
        <button onClick={() => setCurrent(p => Math.min(total, p + 1))} disabled={current === total} className="page-btn">Next</button>
      </div>
    );
  };

  return (
    <>
      <header className="header-container" style={{ marginTop: '40px' }}>
        <div className="header-titles">
          <h1>
            <BookOpen size={28} color="#3b82f6" style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} /> 
            Course Catalog
          </h1>
          <p className="header-subtitle">You have view-only access to the curriculum. Contact a Super Admin to edit or post new content.</p>
        </div>
      </header>
      
      {!activeCourse ? (
        loading ? (
          <div style={{ color: 'var(--text-muted)' }}>Loading courses...</div>
        ) : (
          <div className="cards-grid">
            {currentCourses.map(course => (
              <div key={course._id} className="user-card" onClick={() => handleCourseClick(course)} style={{ padding: '24px', display: 'flex', flexDirection: 'column', cursor: 'pointer' }}>
                <div className="user-card-top" style={{ marginBottom: '16px', borderBottom: '1px dashed var(--border-color)', paddingBottom: '16px' }}>
                  <h3 className="user-card-name" style={{ fontSize: '18px', color: 'var(--text-main)' }}>{course.name}</h3>
                </div>
                <div className="user-card-body" style={{ flexGrow: 1, border: 'none', margin: '0 0 20px 0', padding: 0 }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0, lineHeight: '1.6' }}>
                    {course.description?.length > 120 ? `${course.description.substring(0, 120)}...` : course.description || "No description provided."}
                  </p>
                </div>
                <div className="user-card-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="status-badge verified" style={{ backgroundColor: '#eef2ff', color: '#4f46e5' }}>
                    ⏱️ {course.duration || 'N/A'}
                  </span>
                  <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>
                    👤 {course.instructor || 'Unassigned'}
                  </span>
                </div>
              </div>
            ))}
            {currentCourses.length === 0 && (
              <div className="empty-state" style={{ gridColumn: '1 / -1', padding: '40px', textAlign: 'center' }}>
                <div className="empty-icon" style={{ fontSize: '48px', marginBottom: '16px' }}>📚</div>
                <h3 style={{ color: 'var(--text-main)', fontSize: '20px', marginBottom: '8px' }}>No courses available</h3>
                <p style={{ color: 'var(--text-muted)' }}>The curriculum catalog is currently empty.</p>
              </div>
            )}
            {renderPagination(totalPages, currentPage, setCurrentPage)}
          </div>
        )
      ) : (
        <div>
          <button onClick={() => setActiveCourse(null)} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', marginBottom: '24px', fontWeight: 700, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px', padding: 0 }}>
            ← Back to Course Catalog
          </button>
          
          {loadingDetails ? (
            <div style={{ color: 'var(--text-muted)' }}>Loading course curriculum details...</div>
          ) : courseDetails ? (
            <SyllabusPreview 
              courseDetails={courseDetails} 
              expandedModules={expandedModules} 
              expandedSubModules={expandedSubModules} 
              toggleModule={toggleModule} 
              toggleSubModule={toggleSubModule} 
            />
          ) : (
            <div style={{ color: '#ef4444' }}>Failed to load course details.</div>
          )}
        </div>
      )}
    </>
  );
};

const SyllabusPreview = ({ courseDetails, expandedModules, expandedSubModules, toggleModule, toggleSubModule }) => (
  <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', padding: '32px', borderRadius: '12px', boxShadow: 'var(--shadow-sm)' }}>
    <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '24px', marginBottom: '24px' }}>
      <h3 style={{ color: 'var(--text-main)', fontSize: '28px', margin: '0 0 8px 0', fontWeight: 800 }}>{courseDetails.name}</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '16px', margin: '0 0 16px 0', lineHeight: 1.6 }}>{courseDetails.description}</p>
      <div style={{ display: 'flex', gap: '24px', fontSize: '14px', color: 'var(--text-muted)' }}>
        <div>⏱️ <strong>Duration:</strong> <span style={{color:'var(--text-main)'}}>{courseDetails.duration || 'N/A'}</span></div>
        <div>👤 <strong>Instructor:</strong> <span style={{color:'var(--text-main)'}}>{courseDetails.instructor || 'N/A'}</span></div>
        <div>🏷️ <strong>Status:</strong> <span style={{ color: courseDetails.status === 'published' ? '#16a34a' : '#ea580c', textTransform: 'uppercase', fontWeight: 700 }}>{courseDetails.status}</span></div>
      </div>
    </div>

    <h4 style={{ color: 'var(--text-main)', fontSize: '20px', margin: '0 0 16px 0', fontWeight: 700 }}>Syllabus Hierarchy</h4>
    
    {courseDetails.modules && courseDetails.modules.length > 0 ? (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {courseDetails.modules.sort((a, b) => a.order - b.order).map((mod) => {
          const isModExpanded = !!expandedModules[mod._id];
          return (
            <div key={mod._id} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
              <div onClick={() => toggleModule(mod._id)} style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', background: '#f8fafc' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '20px' }}>📁</span>
                  <span style={{ color: 'var(--text-main)', fontWeight: 600, fontSize: '16px' }}>Module {mod.order}: {mod.name}</span>
                </div>
                <span style={{ color: 'var(--text-muted)', fontSize: '14px', fontWeight: 600 }}>{isModExpanded ? '▼ Collapse' : '▲ Expand'}</span>
              </div>

              {isModExpanded && (
                <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Submodules */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingLeft: '16px' }}>
                    <h5 style={{ color: 'var(--text-muted)', fontSize: '12px', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>Sub-Modules & Lessons</h5>
                    
                    {mod.subModules && mod.subModules.length > 0 ? (
                      mod.subModules.sort((a, b) => a.order - b.order).map((sub) => {
                        const isSubExpanded = !!expandedSubModules[sub._id];
                        return (
                          <div key={sub._id} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '6px', overflow: 'hidden' }}>
                            <div onClick={() => toggleSubModule(sub._id)} style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', background: '#f8fafc' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span>📄</span>
                                <span style={{ color: 'var(--text-main)', fontWeight: 600, fontSize: '14px' }}>{sub.name}</span>
                              </div>
                              <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{isSubExpanded ? '▼' : '▲'}</span>
                            </div>

                            {isSubExpanded && (
                              <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)' }}>
                                {sub.videos && sub.videos.length > 0 ? (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {sub.videos.map((vid) => (
                                      <div key={vid._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f1f5f9', border: '1px solid #e2e8f0', padding: '12px 16px', borderRadius: '4px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                          <span>▶️</span>
                                          <span style={{ color: 'var(--text-main)', fontSize: '14px', fontWeight: 500 }}>{vid.title}</span>
                                        </div>
                                        <span style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: 600 }}>⏱️ {vid.duration || 'N/A'}</span>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <div style={{ color: 'var(--text-muted)', fontSize: '13px', fontStyle: 'italic' }}>No video lessons uploaded.</div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div style={{ color: 'var(--text-muted)', fontSize: '14px', fontStyle: 'italic' }}>No sub-modules found.</div>
                    )}
                  </div>

                  {/* Assignments */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: '16px', marginTop: '8px' }}>
                    <h5 style={{ color: 'var(--text-muted)', fontSize: '12px', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>Assignments</h5>
                    {mod.assignments && mod.assignments.length > 0 ? (
                      mod.assignments.map((asm) => (
                        <div key={asm._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fffbeb', border: '1px solid #fde68a', padding: '12px 16px', borderRadius: '6px' }}>
                          <div>
                            <div style={{ color: '#d97706', fontWeight: 700, fontSize: '14px' }}>📝 {asm.title}</div>
                            <div style={{ color: '#92400e', fontSize: '13px', marginTop: '4px' }}>{asm.description}</div>
                          </div>
                          <span style={{ color: '#d97706', fontWeight: 800, fontSize: '13px' }}>💯 Max Marks: {asm.maxMarks}</span>
                        </div>
                      ))
                    ) : (
                      <div style={{ color: 'var(--text-muted)', fontSize: '14px', fontStyle: 'italic' }}>No assignments assigned to this module.</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {courseDetails.finalAssignments && courseDetails.finalAssignments.length > 0 && (
          <div style={{ marginTop: '16px', borderTop: '1px dashed var(--border-color)', paddingTop: '16px' }}>
            <h5 style={{ color: 'var(--text-main)', fontSize: '18px', margin: '0 0 16px 0', fontWeight: 700 }}>Final Examinations</h5>
            {courseDetails.finalAssignments.map(fa => (
              <div key={fa._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '16px', borderRadius: '8px' }}>
                <div>
                  <div style={{ color: '#16a34a', fontWeight: 700, fontSize: '16px' }}>🏆 {fa.title}</div>
                  <div style={{ color: '#166534', fontSize: '14px', marginTop: '4px' }}>{fa.description}</div>
                </div>
                <span style={{ color: '#16a34a', fontWeight: 800, fontSize: '16px' }}>💯 Max Marks: {fa.maxMarks}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    ) : (
      <div style={{ color: 'var(--text-muted)', padding: '16px', fontStyle: 'italic', background: '#f8fafc', borderRadius: '8px', border: '1px dashed var(--border-color)' }}>This course has no modules configured yet.</div>
    )}
  </div>
);

export default AdminContent;

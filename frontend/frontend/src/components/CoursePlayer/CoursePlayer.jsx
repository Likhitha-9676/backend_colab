import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
    getModules, 
    getSubModules, 
    getVideos, 
    getMyEnrollments, 
    updateProgress,
    getFinalAssignments
} from '../api/courseContentApi'; 
import './CoursePlayer.css';

const CoursePlayer = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [modules, setModules] = useState([]);
    const [subModules, setSubModules] = useState({});
    const [videos, setVideos] = useState({});
    const [finalAssignments, setFinalAssignments] = useState([]);
    
    const [activeItem, setActiveItem] = useState(null); 
    const [expandedModule, setExpandedModule] = useState(null);
    const [enrollmentId, setEnrollmentId] = useState(null);
    const [progress, setProgress] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initializePlayerWorkspace = async () => {
            if (!id || id === 'undefined') return;

            try {
                setLoading(true);
                
                // 1. Fetch system tracking logs using safe Axios pipeline handles
                const enrollments = await getMyEnrollments();
                if (Array.isArray(enrollments)) {
                    const currentEnroll = enrollments.find((e) => {
                        const cId = e.courseId?._id || e.courseId;
                        return cId === id;
                    });
                    
                    if (currentEnroll) {
                        setEnrollmentId(currentEnroll._id);
                        setProgress(currentEnroll.completionPercentage || 0);
                    }
                }
            } catch (err) {
                console.warn("Authorization verification block during enrollment history scan.", err);
            }

            try {
                // 2. Try fetching active courses structural tracks elements modules
                const modulesData = await getModules(id);
                const validModules = Array.isArray(modulesData) ? modulesData : [];
                setModules(validModules);

                if (validModules.length > 0) {
                    setExpandedModule(validModules[0]._id);
                    await fetchSubModulesAndContent(validModules[0]._id);
                }

                // Fetch final assignments
                const faData = await getFinalAssignments(id);
                setFinalAssignments(Array.isArray(faData) ? faData : []);
            } catch (err) {
                console.warn("Modules layout map execution failed on authentication tokens verification.", err);
                setModules([]); // Activate fallback tree checks inside layout
            } finally {
                setLoading(false);
            }
        };

        initializePlayerWorkspace();
    }, [id]);

    const fetchSubModulesAndContent = async (moduleId) => {
        try {
            const subModulesData = await getSubModules(moduleId);
            const subModuleArray = Array.isArray(subModulesData) ? subModulesData : [];
            
            setSubModules(prev => ({ ...prev, [moduleId]: subModuleArray }));

            for (const sub of subModuleArray) {
                const videoData = await getVideos(sub._id);
                setVideos(prev => ({
                    ...prev,
                    [sub._id]: Array.isArray(videoData) ? videoData : []
                }));
            }

            if (subModuleArray.length > 0 && !activeItem) {
                setActiveItem({ type: 'submodule', data: subModuleArray[0] });
            }
        } catch (err) {
            console.error("Submodule configuration array cascade sync error:", err);
        }
    };

    const handleModuleToggle = (moduleId) => {
        setExpandedModule(expandedModule === moduleId ? null : moduleId);
        if (!subModules[moduleId]) {
            fetchSubModulesAndContent(moduleId);
        }
    };

    const handleMarkComplete = async () => {
        if (!activeItem || !enrollmentId) {
            alert("Tracking context resolution failure. Session verification invalid.");
            return;
        }

        const targetSubModuleId = activeItem.type === 'submodule' 
            ? activeItem.data._id 
            : activeItem.data.subModuleId;

        if (!targetSubModuleId) return;

        try {
            const responseData = await updateProgress(enrollmentId, targetSubModuleId);
            const newProgress = responseData.completionPercentage ?? responseData.data?.completionPercentage ?? progress;
            setProgress(newProgress);
            alert("Progress tracking metrics parameter successfully updated!");
        } catch (err) {
            console.error("Progress tracking confirmation failure:", err);
            alert("Failed updating progress metadata elements mapping parameters.");
        }
    };

    if (loading) return <div className="player-loading">Streaming interactive nodes...</div>;

    return (
        <div className="player-container">
            {/* Sidebar View Framework */}
            <aside className="roadmap-sidebar">
                <div className="sidebar-header-meta">
                    <h2 className="roadmap-title">Syllabus Roadmap</h2>
                    <div className="sidebar-progress-wrapper">
                        <span className="progress-text-tag">Progress</span>
                        <span className="progress-value-tag">{progress}%</span>
                    </div>
                </div>

                <nav className="accordion-menu">
                    {modules.length > 0 ? (
                        modules.map((mod, idx) => (
                            <div key={mod._id || idx} className="module-group">
                                <button 
                                    className={`module-trigger ${expandedModule === mod._id ? 'active' : ''}`}
                                    onClick={() => handleModuleToggle(mod._id)}
                                >
                                    ▼ Module {idx + 1}: {mod.name}
                                </button>
                                
                                {expandedModule === mod._id && (
                                    <div className="submodule-list-items">
                                        <button 
                                            className={`submodule-item-btn ${activeItem?.type === 'notes' && activeItem.data._id === mod._id ? 'selected' : ''}`}
                                            onClick={() => setActiveItem({ type: 'notes', data: mod })}
                                        >
                                            📝 Module Notes
                                        </button>
                                        {subModules[mod._id]?.map((sub) => (
                                            <div key={sub._id} className="submodule-nested-group">
                                                
                                                <button 
                                                    className={`submodule-item-btn ${activeItem?.type === 'submodule' && activeItem.data._id === sub._id ? 'selected' : ''}`}
                                                    onClick={() => setActiveItem({ type: 'submodule', data: sub })}
                                                >
                                                    📄 {sub.name}
                                                </button>

                                                {videos[sub._id]?.map((vid) => (
                                                    <button
                                                        key={vid._id}
                                                        className={`submodule-item-btn video-sub-btn ${activeItem?.type === 'video' && activeItem.data._id === vid._id ? 'selected' : ''}`}
                                                        onClick={() => setActiveItem({ type: 'video', data: vid })}
                                                    >
                                                        ▶ {vid.title} <span className="vid-duration">({vid.duration || 'N/A'})</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )) || <div className="sub-loading">Synchronizing active components maps...</div>}

                                        {mod.assignments?.map((assignment) => (
                                            <button 
                                                key={assignment._id}
                                                className={`submodule-item-btn ${activeItem?.type === 'assignment' && activeItem.data._id === assignment._id ? 'selected' : ''}`}
                                                onClick={() => setActiveItem({ type: 'assignment', data: assignment })}
                                            >
                                                📝 Assignment: {assignment.title}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))
                    ) : (
                        /* Standard visual design fallback parameters when api credentials fail */
                        <div className="fallback-accordion">
                            <div className="fallback-hdr">▼ Module 1: Tutorials Module</div>
                            <div className="fallback-sub-stack">
                                <button 
                                    className={`fallback-sub-btn ${!activeItem || activeItem.data.name === 'Tutorials Topic' ? 'active' : ''}`}
                                    onClick={() => setActiveItem({ type: 'submodule', data: { _id: 'f1', name: 'Tutorials Topic' } })}
                                >
                                    Tutorials Topic
                                </button>
                                <button 
                                    className={`fallback-sub-btn ${activeItem?.data.name === 'Tutorials Video Lesson' ? 'active' : ''}`}
                                    onClick={() => setActiveItem({ type: 'submodule', data: { _id: 'f2', name: 'Tutorials Video Lesson' } })}
                                >
                                    Tutorials Video Lesson
                                </button>
                            </div>
                            <div className="disabled-hdr">🔒 Assignments (No Content)</div>
                            <div className="disabled-hdr">🔒 Quizzes (No Content)</div>
                        </div>
                    )}

                    {finalAssignments.length > 0 && (
                        <div className="module-group" style={{marginTop: '20px'}}>
                            <button 
                                className={`module-trigger ${activeItem?.type === 'final_assessment' ? 'active' : ''}`}
                                onClick={() => setActiveItem({ type: 'final_assessment', data: finalAssignments[0] })}
                                style={{background: '#8b5cf6', color: 'white'}}
                            >
                                🏆 Final Assessment
                            </button>
                        </div>
                    )}
                </nav>

                <button className="leave-player-btn" onClick={() => navigate(-1)}>
                    ← Leave Player
                </button>
            </aside>

            {/* Content Workspace Area Stage Component Canvas */}
            <main className="content-workspace">
                <header className="workspace-header-bar">
                    <button className="back-nav-btn" onClick={() => navigate(-1)}>← Back</button>
                    <div className="top-banner-progress-pill">Course Progress : {progress}%</div>
                </header>

                <div className="workspace-card">
                    {activeItem ? (
                        <div className="dynamic-content-area">
                            <h1 className="content-headline">{activeItem.data.name || activeItem.data.title}</h1>
                            
                            {activeItem.type === 'video' ? (
                                <div className="video-viewport-wrapper">
                                    {activeItem.data.videoUrl ? (
                                        <iframe
                                            className="video-frame"
                                            src={activeItem.data.videoUrl.replace("watch?v=", "embed/")}
                                            title={activeItem.data.title}
                                            allowFullScreen
                                        ></iframe>
                                    ) : (
                                        <div className="no-video-placeholder">Streaming video interface configuration empty.</div>
                                    )}
                                </div>
                            ) : activeItem.type === 'notes' ? (
                                <div className="text-content-reader">
                                    <p className="instruction-subtext">Review the comprehensive notes for this module:</p>
                                    <div className="topic-body-box" dangerouslySetInnerHTML={{ __html: activeItem.data.notes || '<p>No notes available for this module yet.</p>' }} />
                                </div>
                            ) : activeItem.type === 'assignment' ? (
                                <div className="text-content-reader">
                                    <p className="instruction-subtext">Complete the assignment questions below:</p>
                                    <div className="topic-body-box">
                                        <h3>{activeItem.data.title}</h3>
                                        <p>{activeItem.data.description}</p>
                                        <hr style={{margin: '20px 0'}}/>
                                        {activeItem.data.questions && activeItem.data.questions.map((q, i) => (
                                            <div key={i} style={{marginBottom: '20px', padding: '15px', background: '#f8fafc', borderRadius: '8px', borderLeft: '4px solid #3b82f6'}}>
                                                <strong>Q{i + 1}: {q.question}</strong>
                                                <ul style={{marginTop: '10px', listStyleType: 'disc', paddingLeft: '20px'}}>
                                                    {q.options.map((opt, j) => (
                                                        <li key={j}>{opt}</li>
                                                    ))}
                                                </ul>
                                                <details style={{marginTop: '10px'}}>
                                                    <summary style={{cursor: 'pointer', color: '#059669'}}>Show Answer</summary>
                                                    <p style={{marginTop: '5px'}}><strong>{q.correctAnswer}</strong></p>
                                                </details>
                                            </div>
                                        ))}
                                        {(!activeItem.data.questions || activeItem.data.questions.length === 0) && (
                                            <p>No questions provided for this assignment.</p>
                                        )}
                                    </div>
                                </div>
                            ) : activeItem.type === 'final_assessment' ? (
                                <div className="text-content-reader">
                                    <p className="instruction-subtext">Complete your final requirements to finish the course.</p>
                                    <div className="topic-body-box">
                                        <h3>{activeItem.data.title || 'Final Assessment'}</h3>
                                        <p>{activeItem.data.description}</p>
                                        <hr style={{margin: '20px 0'}}/>
                                        
                                        <h4>Final Exam Questions:</h4>
                                        {activeItem.data.questions && activeItem.data.questions.map((q, i) => (
                                            <div key={i} style={{marginBottom: '20px', padding: '15px', background: '#f8fafc', borderRadius: '8px', borderLeft: '4px solid #8b5cf6'}}>
                                                <strong>Q{i + 1}: {q.question}</strong>
                                                <ul style={{marginTop: '10px', listStyleType: 'disc', paddingLeft: '20px'}}>
                                                    {q.options.map((opt, j) => (
                                                        <li key={j}>{opt}</li>
                                                    ))}
                                                </ul>
                                                <details style={{marginTop: '10px'}}>
                                                    <summary style={{cursor: 'pointer', color: '#059669'}}>Show Answer</summary>
                                                    <p style={{marginTop: '5px'}}><strong>{q.correctAnswer}</strong></p>
                                                </details>
                                            </div>
                                        ))}

                                        <hr style={{margin: '30px 0'}}/>
                                        <h4>Technical Interview Question:</h4>
                                        <p style={{background: '#f8fafc', padding: '15px', borderRadius: '8px', borderLeft: '4px solid #3b82f6'}}>
                                            {activeItem.data.interviewQuestion || 'No interview question provided.'}
                                        </p>
                                        {activeItem.data.idealAnswer && (
                                            <details style={{marginTop: '15px', padding: '10px', background: '#ecfdf5', borderRadius: '8px'}}>
                                                <summary style={{cursor: 'pointer', fontWeight: 'bold', color: '#059669'}}>Show Ideal Answer</summary>
                                                <p style={{marginTop: '10px'}}>{activeItem.data.idealAnswer}</p>
                                            </details>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-content-reader">
                                    <p className="instruction-subtext">Review configuration rules and complete reading blocks:</p>
                                    <div className="topic-body-box" dangerouslySetInnerHTML={{ __html: activeItem.data.content || `Welcome to your lecture workspace loop covering <strong>${activeItem.data.name}</strong>. Complete items inside this block selection step tracking node sequence to securely increment profiles parameters.` }} />
                                </div>
                            )}

                            <div className="action-interactive-area">
                                <button className="complete-action-trigger-btn" onClick={handleMarkComplete}>
                                    Completed ✓
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="welcome-placeholder">
                            <h1 className="content-headline">Welcome To Learning Stream!</h1>
                            <p className="instruction-subtext">Select an active node roadmap index element from your left console menu panel layer.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default CoursePlayer;
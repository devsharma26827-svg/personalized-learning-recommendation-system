import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    
    const [pathData, setPathData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [recommendation, setRecommendation] = useState(null);
    const [recLoading, setRecLoading] = useState(false);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const res = await api.get('/paths/dashboard');
            if (!res.data.hasPath) {
                navigate('/onboarding');
            } else {
                setPathData(res.data);
            }
        } catch (err) {
            console.error("Dashboard fetch error", err);
        } finally {
            setLoading(false);
        }
    };

    const markComplete = async (topicId) => {
        try {
            await api.put(`/paths/topic/${topicId}/complete`);
            // Optimistic update
            const newTopics = pathData.topics.map(t => t.id === topicId ? { ...t, status: 'completed' } : t);
            const completedTopics = newTopics.filter(t => t.status === 'completed');
            const progress = Math.round((completedTopics.length / newTopics.length) * 100);
            
            setPathData({ ...pathData, topics: newTopics, progress });
        } catch (err) {
            console.error(err);
        }
    };

    const fetchRecommendation = async () => {
        setRecLoading(true);
        try {
            const res = await api.get('/paths/recommendation');
            setRecommendation(res.data);
        } catch (err) {
            console.error("AI Recommendation Error", err);
        } finally {
            setRecLoading(false);
        }
    };

    if (loading) {
        return <div className="loader-container"><div className="loader"></div></div>;
    }

    return (
        <div className="dashboard-layout">
            <div className="sidebar">
                <div className="brand">AI Learning<br/>Systems</div>
                
                <div className="nav-link active">Dashboard</div>
                <div className="nav-link" onClick={() => navigate('/onboarding')}>Edit Preferences</div>
                <div style={{flex: 1}}></div>
                <div className="nav-link" onClick={logout} style={{color: '#ff6b6b'}}>Logout</div>
            </div>

            <div className="main-content">
                <div className="header-section">
                    <div>
                        <h1 style={{fontSize: '2.5rem', marginBottom: '0.5rem'}}>Welcome, {user.name}</h1>
                        <p style={{color: 'var(--text-muted)'}}>Here is your personalized roadmap.</p>
                    </div>
                </div>

                {pathData && (
                    <>
                        <div className="progress-section">
                            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
                                <div>
                                    <h2 style={{color: 'var(--secondary-accent)'}}>{pathData.path.title}</h2>
                                    <p style={{color: 'var(--text-muted)', marginTop: '0.5rem'}}>{pathData.path.description}</p>
                                </div>
                                <div style={{fontSize: '2rem', fontWeight: 'bold'}}>{pathData.progress}%</div>
                            </div>
                            <div className="progress-bar-container">
                                <div className="progress-bar" style={{ width: `${pathData.progress}%` }}></div>
                            </div>
                        </div>

                        <div style={{display: 'flex', gap: '2rem', alignItems: 'flex-start'}}>
                            <div className="topic-list" style={{flex: 2}}>
                                <h3>Curriculum</h3>
                                {pathData.topics.map((topic, index) => (
                                    <div key={topic.id} className={`topic-card ${topic.status === 'completed' ? 'completed' : ''}`}>
                                        <div>
                                            <h3>{index + 1}. {topic.title}</h3>
                                            <p>{topic.description}</p>
                                            
                                            {topic.resources && topic.resources.length > 0 && (
                                                <div style={{marginTop: '1rem', display: 'flex', gap: '10px', flexWrap: 'wrap'}}>
                                                    {topic.resources.map((res, i) => (
                                                        <span key={i} style={{fontSize: '0.8rem', padding: '0.3rem 0.6rem', background: 'rgba(255,255,255,0.05)', borderRadius: '4px'}}>
                                                            🔗 {res.title}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            {topic.status === 'completed' ? (
                                                <button className="btn-complete done">✓ Done</button>
                                            ) : (
                                                <button className="btn-complete" onClick={() => markComplete(topic.id)}>Mark Complete</button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div style={{flex: 1}}>
                                <h3>AI Assistant</h3>
                                <div className="recommendation-card">
                                    <h4 style={{marginBottom: '1rem'}}>Not sure what to do?</h4>
                                    <button 
                                        onClick={fetchRecommendation} 
                                        className="btn-primary"
                                        disabled={recLoading}
                                        style={{marginBottom: '1rem'}}
                                    >
                                        {recLoading ? 'Thinking...' : 'Get Next Steps'}
                                    </button>

                                    {recommendation && (
                                        <div style={{animation: 'slideUp 0.3s ease', marginTop: '1rem'}}>
                                            <div style={{marginBottom: '1rem'}}>
                                                <span style={{color: 'var(--text-muted)', fontSize: '0.85rem'}}>NEXT TOPIC</span>
                                                <div style={{fontWeight: 'bold'}}>{recommendation.next_topic}</div>
                                            </div>
                                            <div style={{marginBottom: '1rem'}}>
                                                <span style={{color: 'var(--text-muted)', fontSize: '0.85rem'}}>REVISION</span>
                                                <div style={{fontSize: '0.9rem'}}>{recommendation.revision_suggestion}</div>
                                            </div>
                                            <div>
                                                <span style={{color: 'var(--text-muted)', fontSize: '0.85rem'}}>PRACTICE TASK</span>
                                                <div style={{background: 'rgba(0,0,0,0.2)', padding: '0.8rem', borderRadius: '8px', fontSize: '0.9rem', marginTop: '0.5rem'}}>
                                                    {recommendation.practice_task}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Dashboard;

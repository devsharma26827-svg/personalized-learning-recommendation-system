import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Onboarding = () => {
    const { user, updateContextUser } = useContext(AuthContext);
    const navigate = useNavigate();
    
    const [step, setStep] = useState(1);
    const [interests, setInterests] = useState([]);
    const [skillLevel, setSkillLevel] = useState('Beginner');
    const [goals, setGoals] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        // If user already has these fields, maybe they shouldn't be here, but let them edit
        if (user && user.interests && user.interests.length > 0) {
           setInterests(user.interests);
           setSkillLevel(user.skill_level || 'Beginner');
           setGoals(user.goals || '');
        }
    }, [user]);

    const interestOptions = [
        'Web Development', 'AI / Machine Learning', 'Data Science', 
        'Mobile App Dev', 'Cybersecurity', 'Cloud Computing', 'UI/UX Design'
    ];

    const toggleInterest = (i) => {
        if (interests.includes(i)) {
            setInterests(interests.filter(item => item !== i));
        } else {
            setInterests([...interests, i]);
        }
    };

    const handleSaveAndGenerate = async () => {
        if (interests.length === 0 || !goals) {
            setError("Please fill out all fields.");
            return;
        }

        setLoading(true);
        setError('');

        try {
            // 1. Save Profile
            await api.post('/user/preferences', {
                interests,
                skill_level: skillLevel,
                goals
            });

            updateContextUser({ interests, skill_level: skillLevel, goals });

            // 2. Trigger AI Generation
            await api.post('/paths/generate');
            
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            setError('Failed to generate your personalized path. ' + (err.response?.data?.error || ''));
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="auth-container" style={{flexDirection: 'column'}}>
                <div className="loader" style={{marginBottom: '2rem'}}></div>
                <h2>AI is building your personalized learning path...</h2>
                <p style={{color: 'var(--text-muted)'}}>This might take 10-20 seconds.</p>
            </div>
        );
    }

    return (
        <div className="auth-container">
            <div className="auth-card" style={{ maxWidth: '600px' }}>
                <h2>Customize Your Journey</h2>
                {error && <div className="error-msg">{error}</div>}

                {step === 1 && (
                    <div style={{animation: 'slideUp 0.3s ease'}}>
                        <h3 style={{marginBottom: '1rem'}}>1. What do you want to learn?</h3>
                        <div style={{display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '2rem'}}>
                            {interestOptions.map(opt => (
                                <button
                                    key={opt}
                                    type="button"
                                    onClick={() => toggleInterest(opt)}
                                    style={{
                                        padding: '0.5rem 1rem',
                                        borderRadius: '20px',
                                        border: `1px solid ${interests.includes(opt) ? 'var(--primary-accent)' : 'var(--border-color)'}`,
                                        background: interests.includes(opt) ? 'rgba(108, 92, 231, 0.2)' : 'transparent',
                                        color: 'white',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                        <button onClick={() => setStep(2)} className="btn-primary" disabled={interests.length === 0}>
                            Next Step
                        </button>
                    </div>
                )}

                {step === 2 && (
                    <div style={{animation: 'slideUp 0.3s ease'}}>
                        <h3 style={{marginBottom: '1rem'}}>2. What is your current skill level?</h3>
                        <div className="form-group">
                            <select 
                                value={skillLevel} 
                                onChange={(e) => setSkillLevel(e.target.value)}
                            >
                                <option value="Beginner">Beginner (No prior knowledge)</option>
                                <option value="Intermediate">Intermediate (Some experience)</option>
                                <option value="Advanced">Advanced (Looking for deep dive)</option>
                            </select>
                        </div>

                        <h3 style={{marginBottom: '1rem', marginTop: '2rem'}}>3. What is your ultimate goal?</h3>
                        <div className="form-group">
                            <textarea
                                rows="3"
                                placeholder="E.g., I want to get a job as a Full Stack Developer in 6 months..."
                                value={goals}
                                onChange={(e) => setGoals(e.target.value)}
                            />
                        </div>

                        <div style={{display: 'flex', gap: '10px'}}>
                            <button onClick={() => setStep(1)} className="btn-primary" style={{background: 'transparent', border: '1px solid var(--border-color)'}}>
                                Back
                            </button>
                            <button onClick={handleSaveAndGenerate} className="btn-primary">
                                Generate AI Path
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Onboarding;

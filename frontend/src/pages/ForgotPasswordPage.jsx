import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send, CheckCircle } from 'lucide-react';
import axios from 'axios';

const ForgotPasswordPage = () => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');
        try {
            const res = await axios.post('http://localhost:8080/api/auth/forgot-password', { email });
            if (res.data.error) setError(res.data.error);
            else setMessage(res.data.message);
        } catch (err) {
            setError('Something went wrong. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card glass-card">
                <div className="auth-header">
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                        <div style={{ padding: '1rem', background: 'rgba(124, 58, 237, 0.1)', borderRadius: '50%' }}>
                            <Mail size={32} color="var(--accent-purple)" />
                        </div>
                    </div>
                    <h2>Forgot Password?</h2>
                    <p>Enter your email and we'll send you a link to reset your password.</p>
                </div>

                {message ? (
                    <div style={{ textAlign: 'center' }}>
                        <CheckCircle size={48} color="#10b981" style={{ marginBottom: '1rem' }} />
                        <p style={{ color: '#10b981', fontWeight: '500' }}>{message}</p>
                        <Link to="/login" className="btn-auth" style={{ display: 'block', marginTop: '1.5rem', textDecoration: 'none' }}>
                            Back to Login
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="input-group">
                            <Mail size={18} color="var(--text-secondary)" />
                            <input 
                                type="email" 
                                placeholder="Email Address" 
                                required 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        {error && <p className="error-text">{error}</p>}
                        <button type="submit" className="btn-auth" disabled={loading}>
                            {loading ? 'Sending...' : 'Send Reset Link'}
                        </button>
                        <Link to="/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>
                            <ArrowLeft size={16} /> Back to Login
                        </Link>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ForgotPasswordPage;

import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, CheckCircle, AlertTriangle } from 'lucide-react';
import axios from 'axios';

const ResetPasswordPage = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const navigate = useNavigate();

    const [passwordData, setPasswordData] = useState({
        newPassword: '',
        confirmPassword: ''
    });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            return setError('Passwords do not match');
        }
        setLoading(true);
        setError('');
        try {
            const res = await axios.post('http://localhost:8080/api/auth/reset-password', {
                token,
                newPassword: passwordData.newPassword
            });
            if (res.data.error) setError(res.data.error);
            else setMessage(res.data.message);
        } catch (err) {
            setError('Link expired or invalid. Please request a new one.');
        } finally {
            setLoading(false);
        }
    };

    if (!token) return <div className="auth-container">Invalid Reset Link</div>;

    return (
        <div className="auth-container">
            <div className="auth-card glass-card">
                <div className="auth-header">
                    <h2>Reset Password</h2>
                    <p>Enter your new password below to regain access to your account.</p>
                </div>

                {message ? (
                    <div style={{ textAlign: 'center' }}>
                        <CheckCircle size={48} color="#10b981" style={{ marginBottom: '1rem' }} />
                        <p style={{ color: '#10b981', fontWeight: '500' }}>{message}</p>
                        <button onClick={() => navigate('/login')} className="btn-auth" style={{ width: '100%', marginTop: '1.5rem' }}>
                            Go to Login
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="input-group">
                            <Lock size={18} color="var(--text-secondary)" />
                            <input 
                                type="password" 
                                placeholder="New Password" 
                                required 
                                value={passwordData.newPassword}
                                onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                            />
                        </div>
                        <div className="input-group">
                            <Lock size={18} color="var(--text-secondary)" />
                            <input 
                                type="password" 
                                placeholder="Confirm New Password" 
                                required 
                                value={passwordData.confirmPassword}
                                onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                            />
                        </div>
                        {error && <p className="error-text" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><AlertTriangle size={14}/> {error}</p>}
                        <button type="submit" className="btn-auth" disabled={loading}>
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ResetPasswordPage;

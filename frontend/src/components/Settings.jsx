import React, { useState, useEffect } from 'react';
import { User, Bell, Lock, Save, CheckCircle } from 'lucide-react';
import axios from 'axios';

const Settings = () => {
    const [activeTab, setActiveTab] = useState('profile');
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const [profileData, setProfileData] = useState({
        name: user.name || '',
        email: user.email || '',
        username: user.username || ''
    });

    const [notifData, setNotifData] = useState({
        notifyOnDueDate: user.notifyOnDueDate ?? true,
        notifyOnNewBook: user.notifyOnNewBook ?? true
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.put(`http://localhost:8080/api/settings/profile/${user.id}`, profileData);
            setMessage(res.data.message);
            localStorage.setItem('user', JSON.stringify({ ...user, ...profileData }));
        } catch (err) {
            setError('Failed to update profile');
        }
    };

    const handleUpdateNotifs = async () => {
        try {
            const res = await axios.put(`http://localhost:8080/api/settings/notifications/${activeUserId()}`, notifData);
            setMessage(res.data.message);
            localStorage.setItem('user', JSON.stringify({ ...user, ...notifData }));
        } catch (err) {
            setError('Failed to update preferences');
        }
    };

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            return setError('Passwords do not match');
        }
        try {
            const res = await axios.put(`http://localhost:8080/api/settings/security/${activeUserId()}`, {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            if (res.data.error) setError(res.data.error);
            else setMessage(res.data.message);
        } catch (err) {
            setError('Failed to update password');
        }
    };

    const activeUserId = () => user.id;

    const TabButton = ({ id, icon, title }) => (
        <div 
            onClick={() => setActiveTab(id)}
            className={`glass-card ${activeTab === id ? 'active-tab' : ''}`} 
            style={{ 
                padding: '1rem', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '1rem', 
                cursor: 'pointer',
                border: activeTab === id ? '1px solid var(--accent-purple)' : '1px solid var(--glass-border)',
                background: activeTab === id ? 'rgba(124, 58, 237, 0.1)' : 'var(--glass-bg)'
            }}
        >
            <div style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>{icon}</div>
            <span style={{ fontWeight: '600' }}>{title}</span>
        </div>
    );

    return (
        <div className="main-content" style={{ padding: 0, background: 'none' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {message && <div style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.9rem', marginBottom: '1rem' }}><CheckCircle size={16}/> {message}</div>}
                {error && <div style={{ color: '#ef4444', fontSize: '0.9rem', marginBottom: '1rem' }}>{error}</div>}
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) 3fr', gap: '2rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <TabButton id="profile" icon={<User size={20}/>} title="Profile" />
                    <TabButton id="notifications" icon={<Bell size={20}/>} title="Notifications" />
                    <TabButton id="security" icon={<Lock size={20}/>} title="Security" />
                </div>

                <div className="glass-card" style={{ padding: '2rem' }}>
                    {activeTab === 'profile' && (
                        <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Public Profile</h2>
                            <div className="input-group">
                                <User size={18} color="var(--text-secondary)" />
                                <input 
                                    type="text" 
                                    placeholder="Full Name" 
                                    value={profileData.name}
                                    onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                                />
                            </div>
                            <div className="input-group">
                                <User size={18} color="var(--text-secondary)" />
                                <input 
                                    type="text" 
                                    placeholder="Username" 
                                    value={profileData.username}
                                    onChange={(e) => setProfileData({...profileData, username: e.target.value})}
                                />
                            </div>
                            <div className="input-group">
                                <Bell size={18} color="var(--text-secondary)" />
                                <input 
                                    type="email" 
                                    placeholder="Email Address" 
                                    value={profileData.email}
                                    onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                                />
                            </div>
                            <button className="btn-auth" style={{ width: 'fit-content', padding: '0.75rem 2rem' }}>Save Changes</button>
                        </form>
                    )}

                    {activeTab === 'notifications' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Notification Preferences</h2>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                                <div>
                                    <h4 style={{ fontSize: '1rem' }}>Due Date Reminders</h4>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Get notified 24 hours before a book is due.</p>
                                </div>
                                <input 
                                    type="checkbox" 
                                    checked={notifData.notifyOnDueDate} 
                                    onChange={(e) => setNotifData({...notifData, notifyOnDueDate: e.target.checked})}
                                    style={{ width: '20px', height: '20px' }}
                                />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                                <div>
                                    <h4 style={{ fontSize: '1rem' }}>New Book Alerts</h4>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Get notified when new books are added to the collection.</p>
                                </div>
                                <input 
                                    type="checkbox" 
                                    checked={notifData.notifyOnNewBook} 
                                    onChange={(e) => setNotifData({...notifData, notifyOnNewBook: e.target.checked})}
                                    style={{ width: '20px', height: '20px' }}
                                />
                            </div>
                            <button className="btn-auth" onClick={handleUpdateNotifs} style={{ width: 'fit-content', padding: '0.75rem 2rem' }}>Update Preferences</button>
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Change Password</h2>
                            <div className="input-group">
                                <Lock size={18} color="var(--text-secondary)" />
                                <input 
                                    type="password" 
                                    placeholder="Current Password" 
                                    value={passwordData.currentPassword}
                                    onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                                />
                            </div>
                            <div className="input-group">
                                <Lock size={18} color="var(--text-secondary)" />
                                <input 
                                    type="password" 
                                    placeholder="New Password" 
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                                />
                            </div>
                            <div className="input-group">
                                <Lock size={18} color="var(--text-secondary)" />
                                <input 
                                    type="password" 
                                    placeholder="Confirm New Password" 
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                                />
                            </div>
                            <button className="btn-auth" style={{ width: 'fit-content', padding: '0.75rem 2rem' }}>Update Password</button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Settings;

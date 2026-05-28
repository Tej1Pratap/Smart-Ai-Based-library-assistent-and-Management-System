import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, BookOpen, Clock, AlertTriangle, TrendingUp, Globe } from 'lucide-react';

const AdminDashboard = () => {
    const [stats, setStats] = useState([
        { label: 'Total Books', value: '0', icon: <BookOpen />, color: 'var(--grad-purple)', key: 'totalBooks' },
        { label: 'Total Users', value: '0', icon: <Users />, color: 'var(--grad-blue)', key: 'totalUsers' },
        { label: 'Digital Library', value: '0', icon: <Globe />, color: 'var(--grad-cyan)', key: 'digitalBooks' },
        { label: 'Books Issued', value: '0', icon: <TrendingUp />, color: 'var(--grad-green)', key: 'booksIssued' },
        { label: 'Overdue Books', value: '0', icon: <AlertTriangle />, color: 'var(--grad-pink)', key: 'overdueBooks' },
    ]);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/admin/stats');
            const data = response.data;
            setStats(prev => prev.map(s => ({
                ...s,
                value: data[s.key] !== undefined ? data[s.key].toString() : '0'
            })));
        } catch (err) {
            console.error("Failed to fetch admin stats", err);
            alert("Backend connection failed! Please ensure the server is running on port 8080.");
        }
    };

    return (
        <div className="main-content" style={{ padding: 0, background: 'none' }}>
            <div className="stats-grid">
                {stats.map((stat, index) => (
                    <div 
                        key={index} 
                        className="stat-card" 
                        style={{ 
                            background: stat.color,
                            boxShadow: `0 15px 30px ${stat.color.includes('grad-purple') ? 'rgba(99, 102, 241, 0.4)' : 
                                       stat.color.includes('grad-blue') ? 'rgba(59, 130, 246, 0.4)' : 
                                       stat.color.includes('grad-cyan') ? 'rgba(6, 182, 212, 0.4)' : 
                                       stat.color.includes('grad-green') ? 'rgba(34, 197, 94, 0.4)' : 
                                       stat.color.includes('grad-pink') ? 'rgba(236, 72, 153, 0.4)' : 
                                       'rgba(0,0,0,0.1)'}` 
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="stat-label">{stat.label}</span>
                            <div>{stat.icon}</div>
                        </div>
                        <span className="stat-value">{stat.value}</span>
                    </div>
                ))}
            </div>

            <div className="glass-card" style={{ padding: '1.5rem' }}>
                <h2 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>System Performance</h2>
                <div className="activity-chart" style={{ display: 'flex', alignItems: 'flex-end', gap: '10px', height: '150px', padding: '1rem 0' }}>
                    <div className="chart-bar" style={{ flex: 1, background: 'var(--accent-blue)', height: '40%', borderRadius: '4px' }}></div>
                    <div className="chart-bar" style={{ flex: 1, background: 'var(--accent-purple)', height: '70%', borderRadius: '4px' }}></div>
                    <div className="chart-bar" style={{ flex: 1, background: '#10b981', height: '55%', borderRadius: '4px' }}></div>
                    <div className="chart-bar" style={{ flex: 1, background: '#38bdf8', height: '90%', borderRadius: '4px' }}></div>
                    <div className="chart-bar" style={{ flex: 1, background: '#ef4444', height: '65%', borderRadius: '4px' }}></div>
                </div>
                <p style={{ marginTop: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    User engagement and digital library usage increased by 15% this week.
                </p>
            </div>
        </div>
    );
};

export default AdminDashboard;

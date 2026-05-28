import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart3, TrendingUp, Users, BookOpen, Star, PieChart, Globe } from 'lucide-react';

const Analytics = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get('http://localhost:8080/api/admin/stats');
                setStats(res.data);
            } catch (err) {
                console.error("Failed to fetch analytics");
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="main-content">Loading intelligent insights...</div>;

    const maxBorrowCount = Math.max(...stats.popularBooks.map(b => b.count), 1);

    return (
        <div className="main-content" style={{ padding: 0, background: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem' }}>
                <BarChart3 size={24} color="var(--accent-purple)" />
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Library Analytics & Trends</h2>
            </div>

            <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                <div className="stat-card glass-card">
                    <span className="stat-label">Retention Rate</span>
                    <span className="stat-value">92%</span>
                    <TrendingUp color="#10b981" />
                </div>
                <div className="stat-card glass-card">
                    <span className="stat-label">Active Readers</span>
                    <span className="stat-value">{stats.totalUsers}</span>
                    <Users color="#8b5cf6" />
                </div>
                <div className="stat-card glass-card">
                    <span className="stat-label">Digital Utilization</span>
                    <span className="stat-value">{Math.round((stats.digitalBooks / stats.totalBooks) * 100)}%</span>
                    <Globe color="#3b82f6" />
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
                {/* Popular Books Chart */}
                <div className="glass-card" style={{ padding: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                        <Star size={20} color="#fbbf24" />
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>Most Borrowed Books</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {stats.popularBooks.map((book, i) => (
                            <div key={i} style={{ width: '100%' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '0.85rem' }}>
                                    <span style={{ fontWeight: '500' }}>{book.title}</span>
                                    <span style={{ color: 'var(--text-secondary)' }}>{book.count} borrows</span>
                                </div>
                                <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: `${(book.count / maxBorrowCount) * 100}%`, background: 'var(--header-gradient)', borderRadius: '4px', transition: 'width 1s ease-out' }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Category Distribution */}
                <div className="glass-card" style={{ padding: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                        <PieChart size={20} color="var(--accent-blue)" />
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>Collection Split</h3>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {Object.entries(stats.categoryStats).slice(0, 6).map(([cat, count], i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '10px' }}>
                                <span style={{ fontSize: '0.85rem' }}>{cat}</span>
                                <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--accent-purple)' }}>{count}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Analytics;

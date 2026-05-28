import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { History, BookOpen, CheckCircle } from 'lucide-react';

const ReadingHistory = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await axios.get(`http://localhost:8080/api/user/${user.id}/history`);
                setHistory(res.data);
            } catch (err) {
                console.error("Failed to fetch history");
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, [user.id]);

    if (loading) return <div className="main-content">Loading...</div>;

    return (
        <div className="main-content" style={{ padding: 0, background: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem' }}>
                <History size={24} color="var(--accent-purple)" />
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>My Reading History</h2>
            </div>

            {history.length === 0 ? (
                <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
                    <BookOpen size={48} style={{ margin: '0 auto 1.5rem', opacity: 0.2 }} />
                    <p style={{ color: 'var(--text-secondary)' }}>Your reading history is empty. Start exploring books!</p>
                </div>
            ) : (
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Book Title</th>
                                <th>Author</th>
                                <th>Date Finished</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {history.map(item => (
                                <tr key={item.id}>
                                    <td style={{ fontWeight: 600 }}>{item.book.title}</td>
                                    <td>{item.book.author}</td>
                                    <td>{new Date(item.finishDate).toLocaleDateString()}</td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#10b981' }}>
                                            <CheckCircle size={16} />
                                            {item.status}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ReadingHistory;

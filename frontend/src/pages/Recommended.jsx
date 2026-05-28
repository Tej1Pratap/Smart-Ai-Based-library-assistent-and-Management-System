import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Sparkles, Star, TrendingUp } from 'lucide-react';

const Recommended = () => {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const res = await axios.get(`http://localhost:8080/api/user/${user.id}/recommendations`);
                setBooks(res.data);
            } catch (err) {
                console.error("Failed to fetch recommendations");
            } finally {
                setLoading(false);
            }
        };
        fetchRecommendations();
    }, [user.id]);

    if (loading) return <div className="main-content">Loading AI recommendations...</div>;

    return (
        <div className="main-content" style={{ padding: 0, background: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
                <Sparkles size={24} color="var(--accent-purple)" />
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>AI Recommendations</h2>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2.5rem' }}>Tailored books based on your reading preferences and categories you love.</p>

            {books.length === 0 ? (
                <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
                    <TrendingUp size={48} style={{ margin: '0 auto 1.5rem', opacity: 0.2 }} />
                    <p style={{ color: 'var(--text-secondary)' }}>We're still learning your taste. Start reading more to get personalized suggestions!</p>
                </div>
            ) : (
                <div className="book-grid">
                    {books.map(book => (
                        <div key={book.id} className="book-card glass-card">
                            <div style={{ width: '100%', aspectRatio: '2/3', background: `url(${book.imageUrl || 'https://via.placeholder.com/200x300'})`, backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '8px', marginBottom: '1rem' }} />
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '0.5rem' }}>
                                <Star size={14} fill="#fbbf24" color="#fbbf24" />
                                <span style={{ fontSize: '0.8rem', color: '#fbbf24' }}>Recommended for you</span>
                            </div>
                            <h3 className="book-title">{book.title}</h3>
                            <p className="book-author">{book.author}</p>
                            <button className="btn-auth" style={{ marginTop: 'auto' }}>Borrow</button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Recommended;

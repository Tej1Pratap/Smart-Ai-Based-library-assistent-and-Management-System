import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Heart, Book } from 'lucide-react';

const Favorites = () => {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        const fetchFavorites = async () => {
            try {
                const res = await axios.get(`http://localhost:8080/api/user/${user.id}/favorites`);
                setFavorites(res.data);
            } catch (err) {
                console.error("Failed to fetch favorites");
            } finally {
                setLoading(false);
            }
        };
        fetchFavorites();
    }, [user.id]);

    if (loading) return <div className="main-content">Loading...</div>;

    return (
        <div className="main-content" style={{ padding: 0, background: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem' }}>
                <Heart size={24} color="#ef4444" fill="#ef4444" />
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>My Favorite Books</h2>
            </div>

            {favorites.length === 0 ? (
                <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
                    <Book size={48} style={{ margin: '0 auto 1.5rem', opacity: 0.2 }} />
                    <p style={{ color: 'var(--text-secondary)' }}>You haven't added any books to your favorites yet.</p>
                </div>
            ) : (
                <div className="book-grid">
                    {favorites.map(book => (
                        <div key={book.id} className="book-card glass-card">
                            <div style={{ width: '100%', aspectRatio: '2/3', background: `url(${book.imageUrl || 'https://via.placeholder.com/200x300'})`, backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '8px', marginBottom: '1rem' }} />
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

export default Favorites;

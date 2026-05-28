import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, Book, Calendar } from 'lucide-react';

const BorrowedBooks = () => {
    const [borrowings, setBorrowings] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem('user'));

    const fetchBorrowed = async () => {
        try {
            const res = await axios.get(`http://localhost:8080/api/borrowings/user/${user.id}`);
            // Show only active borrowings
            setBorrowings(res.data.filter(b => b.status === 'ACTIVE'));
        } catch (err) {
            console.error("Failed to fetch borrowed books");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBorrowed();
    }, [user.id]);

    const handleReturn = async (borrowingId) => {
        try {
            await axios.patch(`http://localhost:8080/api/borrowings/${borrowingId}/return`);
            alert('Book returned successfully!');
            fetchBorrowed(); // Refresh list
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to return book');
        }
    };

    if (loading) return <div className="main-content">Loading...</div>;

    return (
        <div className="main-content" style={{ padding: 0, background: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem' }}>
                <Clock size={24} color="var(--accent-blue)" />
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>My Borrowed Books</h2>
            </div>

            {borrowings.length === 0 ? (
                <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
                    <Book size={48} style={{ margin: '0 auto 1.5rem', opacity: 0.2 }} />
                    <p style={{ color: 'var(--text-secondary)' }}>You haven't borrowed any books at the moment.</p>
                </div>
            ) : (
                <div className="book-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 200px))', gap: '1.5rem' }}>
                    {borrowings.map(borrowing => {
                        const book = borrowing.book;
                        const dueDate = new Date(borrowing.dueDate);
                        const daysLeft = Math.ceil((dueDate - new Date()) / (1000 * 60 * 60 * 24));
                        
                        return (
                            <div key={borrowing.id} className="book-card glass-card" style={{ width: '100%', maxWidth: '200px', padding: '0.75rem', gap: '0.5rem' }}>
                                <div style={{ width: '100%', aspectRatio: '2/3', background: `url(${book?.imageUrl || 'https://via.placeholder.com/200x300'})`, backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: '8px', marginBottom: '0.25rem' }} />
                                <h3 className="book-title" style={{ fontSize: '0.9rem', margin: '0 0 2px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{book?.title}</h3>
                                <p className="book-author" style={{ fontSize: '0.75rem', margin: 0 }}>{book?.author}</p>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: daysLeft < 0 ? '#ef4444' : '#f97316', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                                    <Calendar size={12} />
                                    <span>{daysLeft < 0 ? `Overdue by ${Math.abs(daysLeft)} days` : `Due in ${daysLeft} days`}</span>
                                </div>
                                <button onClick={() => handleReturn(borrowing.id)} className="btn-auth" style={{ marginTop: '0.5rem', padding: '0.4rem', fontSize: '0.75rem', background: 'var(--accent-purple)' }}>Return Book</button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default BorrowedBooks;

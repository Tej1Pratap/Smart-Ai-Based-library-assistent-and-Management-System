import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, Plus, CheckCircle, Search, X, User as UserIcon, Book as BookIcon } from 'lucide-react';

const IssuedBooks = () => {
    const [borrowings, setBorrowings] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [users, setUsers] = useState([]);
    const [books, setBooks] = useState([]);
    const [formData, setFormData] = useState({ userId: '', bookId: '' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBorrowings();
        fetchUsers();
        fetchAvailableBooks();
    }, []);

    const fetchBorrowings = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/borrowings');
            setBorrowings(response.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/admin/users');
            setUsers(response.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchAvailableBooks = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/books');
            setBooks(response.data.filter(b => b.status === 'AVAILABLE'));
        } catch (err) {
            console.error(err);
        }
    };

    const handleIssueBook = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8080/api/borrowings', {
                userId: parseInt(formData.userId),
                bookId: parseInt(formData.bookId)
            });
            setShowForm(false);
            setFormData({ userId: '', bookId: '' });
            fetchBorrowings();
            fetchAvailableBooks();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to issue book');
        }
    };

    const handleReturn = async (id) => {
        try {
            await axios.patch(`http://localhost:8080/api/borrowings/${id}/return`);
            fetchBorrowings();
            fetchAvailableBooks();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="main-content">
            <div className="header glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Clock size={28} className="text-secondary" />
                    <h1>Issued Books Management</h1>
                </div>
                <button className="btn-add" onClick={() => setShowForm(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Plus size={18} /> Issue New Book
                </button>
            </div>

            {showForm && (
                <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem', position: 'relative' }}>
                    <button onClick={() => setShowForm(false)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
                        <X size={24} />
                    </button>
                    <h2 style={{ marginBottom: '1.5rem' }}>Issue Book to User</h2>
                    <form onSubmit={handleIssueBook} className="auth-form" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div className="input-group">
                            <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                <UserIcon size={14} /> Select User
                            </label>
                            <select 
                                required 
                                value={formData.userId}
                                onChange={e => setFormData({...formData, userId: e.target.value})}
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white' }}
                            >
                                <option value="">-- Choose User --</option>
                                {users.map(u => (
                                    <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                                ))}
                            </select>
                        </div>
                        <div className="input-group">
                            <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                <BookIcon size={14} /> Select Book
                            </label>
                            <select 
                                required 
                                value={formData.bookId}
                                onChange={e => setFormData({...formData, bookId: e.target.value})}
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white' }}
                            >
                                <option value="">-- Choose Book --</option>
                                {books.map(b => (
                                    <option key={b.id} value={b.id}>{b.title} by {b.author}</option>
                                ))}
                            </select>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', gridColumn: 'span 2' }}>
                            <button type="submit" className="btn-auth" style={{ width: 'auto', padding: '0.75rem 2.5rem' }}>Confirm Issuance</button>
                            <button type="button" className="btn-action-small" onClick={() => setShowForm(false)} style={{ height: 'auto' }}>Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="glass-card" style={{ padding: '1.5rem' }}>
                {loading ? (
                    <p style={{ textAlign: 'center', padding: '2rem' }}>Loading issued records...</p>
                ) : (
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Book Title</th>
                                <th>Issued To</th>
                                <th>Issue Date</th>
                                <th>Due Date</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {borrowings.length === 0 ? (
                                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No books currently issued.</td></tr>
                            ) : (
                                borrowings.map(row => (
                                    <tr key={row.id}>
                                        <td>
                                            <div style={{ fontWeight: '500' }}>{row.book.title}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{row.book.author}</div>
                                        </td>
                                        <td>
                                            <div>{row.user.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{row.user.email}</div>
                                        </td>
                                        <td>{new Date(row.issueDate).toLocaleDateString()}</td>
                                        <td>{new Date(row.dueDate).toLocaleDateString()}</td>
                                        <td>
                                            <span className={row.status === 'ACTIVE' ? 'badge-active' : 'badge-completed'}>
                                                {row.status}
                                            </span>
                                        </td>
                                        <td>
                                            {row.status === 'ACTIVE' && (
                                                <button 
                                                    className="btn-action-small" 
                                                    style={{ display: 'flex', alignItems: 'center', gap: '4px', borderColor: 'var(--secondary)' }}
                                                    onClick={() => handleReturn(row.id)}
                                                >
                                                    <CheckCircle size={14} /> Return
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default IssuedBooks;

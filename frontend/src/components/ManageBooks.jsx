import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Book, Plus, Search, Trash2, Edit, X, ExternalLink } from 'lucide-react';

const ManageBooks = () => {
    const [books, setBooks] = useState([]);
    const [allBooks, setAllBooks] = useState([]); // For search checks
    const [showForm, setShowForm] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [advancedFilters, setAdvancedFilters] = useState({ title: '', author: '', category: 'All' });
    const [formData, setFormData] = useState({ 
        title: '', author: '', description: '', category: '', 
        status: 'AVAILABLE', imageUrl: '', format: 'PHYSICAL', pdfUrl: '', totalQuantity: 1 
    });

    useEffect(() => {
        fetchBooks();
        const handleSearch = (e) => {
            if (e.detail.type === 'quick') {
                setSearchTerm(e.detail.value.toLowerCase());
            } else if (e.detail.type === 'advanced') {
                setAdvancedFilters(e.detail.value);
            }
        };
        window.addEventListener('globalSearch', handleSearch);
        return () => window.removeEventListener('globalSearch', handleSearch);
    }, []);

    useEffect(() => {
        const handleConfirm = () => {
            const filtered = books.filter(b => {
                const matchesQuick = !searchTerm || 
                    (b.title?.toLowerCase().includes(searchTerm) || 
                     b.author?.toLowerCase().includes(searchTerm) || 
                     b.category?.toLowerCase().includes(searchTerm));
                
                const matchesTitle = !advancedFilters.title || b.title?.toLowerCase().includes(advancedFilters.title.toLowerCase());
                return matchesQuick && matchesTitle;
            });

            if (filtered.length === 0) {
                const query = (searchTerm || advancedFilters.title || '').toLowerCase();
                const existsInDb = allBooks.some(b => b.title?.toLowerCase().includes(query));

                if (existsInDb) {
                    window.dispatchEvent(new CustomEvent('show-toast', { 
                        detail: { message: 'Book not available', type: 'warning' } 
                    }));
                } else {
                    window.dispatchEvent(new CustomEvent('show-toast', { 
                        detail: { message: 'Wrong book name', type: 'error' } 
                    }));
                }
            }
        };

        window.addEventListener('searchConfirmed', handleConfirm);
        return () => window.removeEventListener('searchConfirmed', handleConfirm);
    }, [searchTerm, advancedFilters, books, allBooks]);

    const fetchBooks = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/books');
            const physicalBooks = response.data.filter(b => b.format === 'PHYSICAL');
            setAllBooks(physicalBooks);
            setBooks(physicalBooks);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchCoverImage = async (title) => {
        try {
            const res = await axios.get(`https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&limit=1`);
            if (res.data.docs && res.data.docs.length > 0 && res.data.docs[0].cover_i) {
                return `https://covers.openlibrary.org/b/id/${res.data.docs[0].cover_i}-L.jpg`;
            }
        } catch (e) {
            console.error("Failed to fetch cover", e);
        }
        return '';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            let finalImageUrl = formData.imageUrl;
            if (!finalImageUrl) {
                finalImageUrl = await fetchCoverImage(formData.title);
            }
            const submitData = { ...formData, imageUrl: finalImageUrl, format: 'PHYSICAL' };
            if (editMode) {
                await axios.put(`http://localhost:8080/api/books/${currentId}`, submitData);
            } else {
                await axios.post('http://localhost:8080/api/books', submitData);
            }
            closeForm();
            fetchBooks();
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this book?')) {
            try {
                await axios.delete(`http://localhost:8080/api/books/${id}`);
                fetchBooks();
            } catch (err) {
                console.error(err);
            }
        }
    };

    const openEditForm = (book) => {
        setFormData({
            title: book.title,
            author: book.author,
            description: book.description,
            category: book.category,
            status: book.status,
            imageUrl: book.imageUrl || '',
            format: book.format || 'PHYSICAL',
            pdfUrl: book.pdfUrl || '',
            totalQuantity: book.totalQuantity || 1
        });
        setCurrentId(book.id);
        setEditMode(true);
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditMode(false);
        setCurrentId(null);
        setFormData({ title: '', author: '', description: '', category: '', status: 'AVAILABLE', imageUrl: '', format: 'PHYSICAL', pdfUrl: '', totalQuantity: 1 });
    };

    const categories = [
        'All', 
        'Computer Science & IT', 'Mechanical Engineering', 'Electrical & Electronics',
        'Civil Engineering', 'Mathematics', 'Physics', 'Chemistry',
        'Biology & Life Sciences', 'Business & Management', 'Economics',
        'Humanities & Social Sciences', 'Psychology', 'Law & Legal Studies',
        'Medicine & Health Sciences', 'Art & Design', 'History & Archaeology',
        'Literature & Languages', 'Environmental Science', 'Research Methodology',
        'Competitive Exams'
    ];

    return (
        <div className="main-content">
            <div className="glass-card page-header">
                <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '700' }}>Inventory Management (Physical)</h1>
                <button className="btn-add" onClick={() => setShowForm(true)}>
                    <Plus size={18} /> Add New Book
                </button>
            </div>

            {/* Category Filter Bar */}
            <div className="glass-card desktop-only" style={{ padding: '0.75rem', marginBottom: '2rem', display: 'flex', gap: '0.75rem', overflowX: 'auto', whiteSpace: 'nowrap' }}>
                {categories.map(cat => (
                    <button 
                        key={cat}
                        onClick={() => setAdvancedFilters(prev => ({ ...prev, category: cat }))}
                        style={{ 
                            padding: '0.6rem 1.5rem', 
                            borderRadius: '10px', 
                            border: '1px solid var(--glass-border)',
                            background: advancedFilters.category === cat ? 'var(--accent-purple)' : 'rgba(255,255,255,0.05)',
                            color: advancedFilters.category === cat ? 'white' : 'var(--text-secondary)',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            fontSize: '0.9rem',
                            fontWeight: '500'
                        }}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            <div className="mobile-only" style={{ marginBottom: '1.5rem' }}>
                <select 
                    className="search-box" 
                    value={advancedFilters.category} 
                    onChange={(e) => setAdvancedFilters(prev => ({ ...prev, category: e.target.value }))}
                    style={{ width: '100%', cursor: 'pointer' }}
                >
                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
            </div>

            {showForm && (
                <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem', position: 'relative' }}>
                    <button onClick={closeForm} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                        <X size={24} />
                    </button>
                    <h2 style={{ marginBottom: '1.5rem' }}>{editMode ? 'Edit Book' : 'Add New Book'}</h2>
                    <form onSubmit={handleSubmit} className="form-grid">
                        <div className="input-group">
                            <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Title</label>
                            <input value={formData.title} required onChange={e => setFormData({...formData, title: e.target.value})} />
                        </div>
                        <div className="input-group">
                            <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Author</label>
                            <input value={formData.author} required onChange={e => setFormData({...formData, author: e.target.value})} />
                        </div>
                        <div className="input-group" style={{ gridColumn: 'span 2' }}>
                            <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Description</label>
                            <textarea value={formData.description} rows="3" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', width: '100%', outline: 'none', padding: '0.75rem' }} 
                                onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
                        </div>
                        <div className="input-group">
                            <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Category</label>
                            <select value={formData.category} required style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white' }}
                                onChange={e => setFormData({...formData, category: e.target.value})}>
                                <option value="">Select Category</option>
                                <option value="Computer Science & IT">Computer Science & IT</option>
                                <option value="Mechanical Engineering">Mechanical Engineering</option>
                                <option value="Electrical & Electronics">Electrical & Electronics</option>
                                <option value="Civil Engineering">Civil Engineering</option>
                                <option value="Mathematics">Mathematics</option>
                                <option value="Physics">Physics</option>
                                <option value="Chemistry">Chemistry</option>
                                <option value="Biology & Life Sciences">Biology & Life Sciences</option>
                                <option value="Business & Management">Business & Management</option>
                                <option value="Economics">Economics</option>
                                <option value="Humanities & Social Sciences">Humanities & Social Sciences</option>
                                <option value="Psychology">Psychology</option>
                                <option value="Law & Legal Studies">Law & Legal Studies</option>
                                <option value="Medicine & Health Sciences">Medicine & Health Sciences</option>
                                <option value="Art & Design">Art & Design</option>
                                <option value="History & Archaeology">History & Archaeology</option>
                                <option value="Literature & Languages">Literature & Languages</option>
                                <option value="Environmental Science">Environmental Science</option>
                                <option value="Research Methodology">Research Methodology</option>
                                <option value="Competitive Exams">Competitive Exams</option>
                            </select>
                        </div>
                        <div className="input-group">
                            <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Total Quantity</label>
                            <input type="number" min="1" value={formData.totalQuantity} required onChange={e => setFormData({...formData, totalQuantity: parseInt(e.target.value)})} />
                        </div>
                        <div className="input-group" style={{ gridColumn: 'span 2' }}>
                            <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Library Status (Auto-calculated, but can be forced)</label>
                            <select value={formData.status} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white' }}
                                onChange={e => setFormData({...formData, status: e.target.value})}>
                                <option value="AVAILABLE">Available</option>
                                <option value="BORROWED">Borrowed</option>
                                <option value="MAINTENANCE">Maintenance</option>
                            </select>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', gridColumn: 'span 2' }}>
                            <button type="submit" className="btn-auth" style={{ width: 'auto', padding: '0.75rem 2.5rem' }}>
                                {editMode ? 'Update' : 'Save'} Book
                            </button>
                            <button type="button" className="btn-action-small" onClick={closeForm} style={{ height: 'auto' }}>Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="glass-card" style={{ padding: '1.5rem' }}>
                <div className="admin-table-container">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Title</th>
                                <th>Author</th>
                                <th>Category</th>
                                <th>Available</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {books.filter(b => {
                                const matchesQuick = !searchTerm || 
                                    (b.title?.toLowerCase().includes(searchTerm) || 
                                     b.author?.toLowerCase().includes(searchTerm) || 
                                     b.category?.toLowerCase().includes(searchTerm));
                                
                                const matchesTitle = !advancedFilters.title || b.title?.toLowerCase().includes(advancedFilters.title.toLowerCase());
                                const matchesAuthor = !advancedFilters.author || b.author?.toLowerCase().includes(advancedFilters.author.toLowerCase());
                                const matchesCategory = advancedFilters.category === 'All' || b.category === advancedFilters.category;

                                return matchesQuick && matchesTitle && matchesAuthor && matchesCategory;
                            }).map(b => (
                                 <tr key={b.id}>
                                     <td data-label="ID">{b.id}</td>
                                     <td data-label="Title" style={{ fontWeight: '600' }}>{b.title}</td>
                                     <td data-label="Author">{b.author}</td>
                                     <td data-label="Category">{b.category}</td>
                                     <td data-label="Available">
                                         <div style={{ display: 'flex', flexDirection: 'column' }}>
                                             <span style={{ fontWeight: 'bold', color: b.availableQuantity > 0 ? '#10b981' : '#ef4444' }}>
                                                 {b.availableQuantity || 0} Available
                                             </span>
                                             <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                 Total: {b.totalQuantity || 0}
                                             </span>
                                         </div>
                                     </td>
                                     <td data-label="Status">
                                         <span className={b.availableQuantity > 0 ? 'badge-active' : 'badge-overdue'}>
                                             {b.availableQuantity > 0 ? 'IN STOCK' : 'OUT OF STOCK'}
                                         </span>
                                     </td>
                                     <td data-label="Action" style={{ display: 'flex', gap: '8px' }}>
                                         <button className="btn-action-small" title="Edit Book" onClick={() => openEditForm(b)}><Edit size={14}/></button>
                                         <button className="btn-action-small" style={{ borderColor: '#ef4444', color: '#ef4444' }} title="Delete Book" onClick={() => handleDelete(b.id)}><Trash2 size={14}/></button>
                                     </td>
                                 </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManageBooks;

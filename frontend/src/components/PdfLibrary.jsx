import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Book as BookIcon, ExternalLink, Search, FileText } from 'lucide-react';

const PdfLibrary = () => {
    const [books, setBooks] = useState([]);
    const [allBooks, setAllBooks] = useState([]); // For search checks
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [advancedFilters, setAdvancedFilters] = useState({ title: '', author: '', category: 'All' });
    const categories = [
        'All', 
        'Computer Science & IT',
        'Mechanical Engineering',
        'Electrical & Electronics',
        'Civil Engineering',
        'Mathematics',
        'Physics',
        'Chemistry',
        'Biology & Life Sciences',
        'Business & Management',
        'Economics',
        'Humanities & Social Sciences',
        'Psychology',
        'Law & Legal Studies',
        'Medicine & Health Sciences',
        'Art & Design',
        'History & Archaeology',
        'Literature & Languages',
        'Environmental Science',
        'Research Methodology',
        'Competitive Exams'
    ];

    useEffect(() => {
        fetchPdfBooks();

        const handleSearch = (e) => {
            if (e.detail.type === 'quick') {
                setSearchTerm(e.detail.value.toLowerCase());
            } else if (e.detail.type === 'advanced') {
                setAdvancedFilters(e.detail.value);
            }
        };
        window.addEventListener('globalSearch', handleSearch);
        return () => window.removeEventListener('globalSearch', handleSearch);
    }, [selectedCategory]);

    const fetchPdfBooks = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/books');
            const allPdf = response.data.filter(b => b.format === 'DIGITAL');
            setAllBooks(allPdf);
            let filtered = allPdf;
            if (selectedCategory !== 'All') {
                filtered = filtered.filter(b => b.category === selectedCategory);
            }
            setBooks(filtered);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleReadBook = async (book) => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user && user.id) {
            try {
                await axios.post(`http://localhost:8080/api/user/${user.id}/history/${book.id}`, {
                    status: 'FINISHED'
                });
            } catch (err) {
                console.error("Failed to add reading history:", err);
            }
        }
    };

    const filteredBooks = books.filter(b => {
        const matchesQuick = !searchTerm || 
            (b.title?.toLowerCase().includes(searchTerm) || 
             b.author?.toLowerCase().includes(searchTerm) || 
             b.category?.toLowerCase().includes(searchTerm));
        
        const matchesLocal = !searchQuery ||
            b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            b.author.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesTitle = !advancedFilters.title || b.title?.toLowerCase().includes(advancedFilters.title.toLowerCase());
        const matchesAuthor = !advancedFilters.author || b.author?.toLowerCase().includes(advancedFilters.author.toLowerCase());
        const matchesCategory = advancedFilters.category === 'All' || b.category === advancedFilters.category;

        return matchesQuick && matchesLocal && matchesTitle && matchesAuthor && matchesCategory;
    });

    useEffect(() => {
        const handleConfirm = () => {
            if (filteredBooks.length === 0) {
                const query = (searchTerm || searchQuery || advancedFilters.title || '').toLowerCase();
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
    }, [searchTerm, searchQuery, advancedFilters, filteredBooks, allBooks]);

    return (
        <div className="main-content">
            <div className="glass-card page-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <FileText size={28} className="text-secondary" />
                    <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '700' }}>Digital PDF Library</h1>
                </div>
                <div className="search-box" style={{ width: '350px' }}>
                    <Search size={18} color="#64748b" />
                    <input 
                        type="text" 
                        placeholder="Search PDFs..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                window.dispatchEvent(new CustomEvent('searchConfirmed', { detail: { value: searchQuery } }));
                            }
                        }}
                    />
                </div>
            </div>

            {/* Category Selector - Desktop & Mobile */}
            <div className="glass-card desktop-only" style={{ padding: '0.75rem', marginBottom: '2rem', display: 'flex', gap: '0.75rem', overflowX: 'auto', whiteSpace: 'nowrap' }}>
                {categories.map(cat => (
                    <button 
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        style={{ 
                            padding: '0.6rem 1.5rem', 
                            borderRadius: '10px', 
                            border: '1px solid var(--glass-border)',
                            background: selectedCategory === cat ? '#38bdf8' : 'rgba(255,255,255,0.05)',
                            color: selectedCategory === cat ? 'white' : 'var(--text-secondary)',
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
                    value={selectedCategory} 
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    style={{ width: '100%', cursor: 'pointer' }}
                >
                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
            </div>

            {loading ? (
                <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>Loading digital collection...</div>
            ) : (
                <div className="book-grid">
                    {filteredBooks.length === 0 ? (
                        <div className="glass-card" style={{ gridColumn: 'span 3', padding: '3rem', textAlign: 'center' }}>
                            <BookIcon size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                            <p>No PDF books found matching your search.</p>
                        </div>
                    ) : (
                        filteredBooks.map(book => (
                            <div key={book.id} className="book-card glass-card" style={{ padding: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                <div style={{ height: '140px', borderRadius: '8px', background: `linear-gradient(45deg, var(--accent-purple), var(--accent-blue))`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                    <FileText size={48} style={{ opacity: 0.5 }} />
                                </div>
                                <div style={{ marginTop: '0.25rem' }}>
                                    <h3 style={{ fontSize: '0.85rem', marginBottom: '0.1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{book.title}</h3>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.7rem' }}>{book.author}</p>
                                    <span style={{ fontSize: '0.65rem', background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', padding: '1px 6px', borderRadius: '4px', marginTop: '0.25rem', display: 'inline-block' }}>
                                        {book.category}
                                    </span>
                                </div>
                                <a 
                                    href={book.pdfUrl} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    onClick={() => handleReadBook(book)}
                                    className="btn-auth"
                                    style={{ 
                                        marginTop: '0.5rem', 
                                        padding: '0.4rem',
                                        fontSize: '0.75rem',
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center', 
                                        gap: '6px',
                                        textDecoration: 'none'
                                    }}
                                >
                                    <ExternalLink size={14} /> Read PDF
                                </a>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default PdfLibrary;

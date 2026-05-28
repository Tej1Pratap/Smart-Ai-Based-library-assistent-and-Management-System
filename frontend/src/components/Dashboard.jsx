import React, { useState, useEffect } from 'react';
import { BookOpen, UserCheck, Users, Clock, Heart, Star, ChevronRight, TrendingUp, Sparkles } from 'lucide-react';
import axios from 'axios';

const Dashboard = () => {
    const [user] = useState(() => {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [books, setBooks] = useState([]);
    const [allBooks, setAllBooks] = useState([]); // Keep track of entire collection for search checks
    const [popularBooks, setPopularBooks] = useState([]);
    const [recentBooks, setRecentBooks] = useState([]);
    const [borrowedBooks, setBorrowedBooks] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [stats, setStats] = useState([
        { label: 'Total Books', value: '0', icon: <BookOpen />, color: 'var(--grad-blue)' },
        { label: 'Active Loans', value: '0', icon: <BookOpen />, color: 'var(--grad-purple)' },
        { label: 'Wishlist', value: '0', icon: <Heart />, color: 'var(--grad-pink)' },
        { label: 'Read History', value: '0', icon: <Clock />, color: 'var(--grad-orange)' },
    ]);
    const [loading, setLoading] = useState(true);


    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [advancedFilters, setAdvancedFilters] = useState({ title: '', author: '', category: 'All' });
    const [viewAllType, setViewAllType] = useState(null); // 'popular' or 'recent' or null

    if (!user) {
        return <div className="main-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
            <div className="glass-card" style={{ padding: '2rem' }}>Please login to view your dashboard.</div>
        </div>;
    }


    const filterBySearch = (list) => {
        return list.filter(b => {
            const matchesQuick = !searchTerm || 
                (b.title?.toLowerCase().includes(searchTerm) || 
                 b.author?.toLowerCase().includes(searchTerm) || 
                 b.category?.toLowerCase().includes(searchTerm));

            const matchesTitle = !advancedFilters.title || b.title?.toLowerCase().includes(advancedFilters.title.toLowerCase());
            const matchesAuthor = !advancedFilters.author || b.author?.toLowerCase().includes(advancedFilters.author.toLowerCase());
            const matchesCategory = advancedFilters.category === 'All' || b.category === advancedFilters.category;

            return matchesQuick && matchesTitle && matchesAuthor && matchesCategory;
        });
    };

    const toggleFavorite = async (bookId) => {
        if (!user) return;
        try {
            await axios.post(`http://localhost:8080/api/user/${user.id}/favorites/${bookId}`);
            setFavorites(prev => prev.includes(bookId) ? prev.filter(id => id !== bookId) : [...prev, bookId]);
        } catch (err) {
            console.error("Toggle favorite failed");
        }
    };

    const handleBorrow = async (bookId) => {
        if (!user) return;
        try {
            await axios.post('http://localhost:8080/api/borrowings', {
                userId: user.id,
                bookId: bookId
            });
            alert('Book borrowed successfully!');
            const response = await axios.get('http://localhost:8080/api/books');
            const filtered = selectedCategory === 'All' ? response.data : response.data.filter(b => b.category === selectedCategory);
            setBooks(filtered);
            setPopularBooks([...filtered].sort((a, b) => (b.borrowCount || 0) - (a.borrowCount || 0)).slice(0, 5));
            setRecentBooks([...filtered].sort((a, b) => b.id - a.id).slice(0, 4));
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to borrow book');
        }
    };

    const BookSection = ({ title, icon, books, onViewAll }) => (
        <div style={{ marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ padding: '0.6rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', color: 'var(--accent-purple)' }}>{icon}</div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{title}</h2>
                </div>
                <button 
                    onClick={onViewAll}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', fontSize: '0.9rem' }}
                >
                    View All <ChevronRight size={16} />
                </button>
            </div>
            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', 
                gap: '1rem' 
            }}>
                {books.map((book) => (
                    <div key={book.id} className="book-card glass-card" style={{ padding: '0', overflow: 'hidden', position: 'relative' }}>
                        <div style={{ position: 'absolute', top: '10px', right: '10px', zIndex: 10 }}>
                            <button 
                                onClick={() => toggleFavorite(book.id)}
                                style={{ background: 'rgba(0,0,0,0.3)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backdropFilter: 'blur(4px)' }}
                            >
                                <Heart size={16} fill={favorites.includes(book.id) ? "#ef4444" : "none"} color={favorites.includes(book.id) ? "#ef4444" : "white"} />
                            </button>
                        </div>
                        <div style={{ width: '100%', height: '140px', background: `linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.8)), url(${book.imageUrl || 'https://via.placeholder.com/200x300'})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
                        </div>
                        <div style={{ padding: '0.6rem', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <span style={{ fontSize: '0.65rem', color: 'var(--accent-purple)', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                {book.format || 'PHYSICAL'}
                            </span>
                             <h3 style={{ fontSize: '0.85rem', fontWeight: '600', margin: '1px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{book.title}</h3>
                             <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>{book.author}</p>
                            {book.format === 'PHYSICAL' && (
                                 <p style={{ fontSize: '0.65rem', color: book.availableQuantity > 0 ? '#10b981' : '#ef4444', marginBottom: '0.3rem', fontWeight: 'bold' }}>
                                     {book.availableQuantity || 0} left
                                 </p>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                                    <TrendingUp size={12} color="#10b981" />
                                    <span style={{ fontSize: '0.7rem', color: '#10b981' }}>{book.borrowCount || 0}</span>
                                </div>
                                {book.format === 'DIGITAL' ? (
                                    <a 
                                        href={book.pdfUrl} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        style={{ padding: '0.4rem 1rem', background: 'var(--secondary)', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600', textDecoration: 'none' }}
                                    >
                                        Read PDF
                                    </a>
                                ) : (
                                    <button 
                                        onClick={() => handleBorrow(book.id)}
                                        disabled={(book.availableQuantity || 0) <= 0}
                                        style={{ 
                                            padding: '0.4rem 1rem', 
                                            background: (book.availableQuantity || 0) <= 0 ? 'var(--glass-border)' : 'var(--accent-blue)', 
                                            border: 'none', 
                                            borderRadius: '8px', 
                                            color: (book.availableQuantity || 0) <= 0 ? 'var(--text-secondary)' : 'white', 
                                            cursor: (book.availableQuantity || 0) <= 0 ? 'not-allowed' : 'pointer', 
                                            fontSize: '0.8rem', 
                                            fontWeight: '600' 
                                        }}
                                    >
                                        {(book.availableQuantity || 0) <= 0 ? 
                                            (book.expectedReturnDate ? `Back on ${book.expectedReturnDate}` : 'Out of Stock') 
                                            : 'Borrow'
                                        }
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );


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
        const handleSearch = (e) => {
            if (e.detail.type === 'quick') {
                setSearchTerm(e.detail.value.toLowerCase());
            } else if (e.detail.type === 'advanced') {
                setAdvancedFilters(e.detail.value);
                if (e.detail.value.category) setSelectedCategory(e.detail.value.category);
            }
        };
        window.addEventListener('globalSearch', handleSearch);
        return () => window.removeEventListener('globalSearch', handleSearch);
    }, []);

    // Effect to sync back changes from selectedCategory to advancedFilters
    useEffect(() => {
        setAdvancedFilters(prev => ({ ...prev, category: selectedCategory }));
    }, [selectedCategory]);

    useEffect(() => {
        const fetchData = async () => {
            if (!user?.id) {
                setLoading(false);
                return;
            }

            try {
                const [booksRes, favRes, statsRes, borrowRes] = await Promise.all([

                    axios.get('http://localhost:8080/api/books'),
                    axios.get(`http://localhost:8080/api/user/${user.id}/favorites`),
                    axios.get(`http://localhost:8080/api/user/${user.id}/stats`),
                    axios.get(`http://localhost:8080/api/borrowings/user/${user.id}`)
                ]);

                const allBooksData = booksRes.data;
                setAllBooks(allBooksData);
                
                // We keep all books in 'books' state and filter during render for better responsiveness
                setBooks(allBooksData);
                
                setBorrowedBooks(borrowRes.data.filter(b => b.status === 'ACTIVE'));
                setFavorites(favRes.data.map(f => f.id));

                if (statsRes.data) {
                    setStats([
                        { label: 'Total Books', value: statsRes.data.totalBooks.toLocaleString(), icon: <BookOpen />, color: 'var(--grad-blue)' },
                        { label: 'Active Loans', value: statsRes.data.activeLoans, icon: <BookOpen />, color: 'var(--grad-purple)' },
                        { label: 'Wishlist', value: statsRes.data.wishlist, icon: <Heart />, color: 'var(--grad-pink)' },
                        { label: 'Read History', value: statsRes.data.readHistory, icon: <Clock />, color: 'var(--grad-orange)' },
                    ]);
                }

                // Initialize popular and recent books
                setPopularBooks([...allBooksData].sort((a, b) => (b.borrowCount || 0) - (a.borrowCount || 0)).slice(0, 5));
                setRecentBooks([...allBooksData].sort((a, b) => b.id - a.id).slice(0, 4));

            } catch (err) {
                console.error("Failed to fetch dashboard data");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user?.id]);


    useEffect(() => {
        const handleConfirm = () => {
            const results = filterBySearch(books);
            if (results.length === 0) {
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



    if (loading) return (
        <div className="main-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
            <div className="glass-card" style={{ padding: '2rem' }}>Loading Dashboard...</div>
        </div>
    );

    if (viewAllType) {

        const title = viewAllType === 'popular' ? 'Popular Books' : 'Recently Added';
        const icon = viewAllType === 'popular' ? <TrendingUp size={20}/> : <Sparkles size={20}/>;
        const sortedBooks = viewAllType === 'popular' 
            ? [...books].sort((a, b) => (b.borrowCount || 0) - (a.borrowCount || 0))
            : [...books].sort((a, b) => b.id - a.id);

        return (
            <div className="main-content" style={{ padding: 0, background: 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ padding: '0.75rem', background: 'var(--accent-purple)', color: 'white', borderRadius: '12px' }}>{icon}</div>
                        <h2 style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>{title}</h2>
                    </div>
                    <button 
                        onClick={() => setViewAllType(null)}
                        className="btn-action-small"
                        style={{ padding: '0.75rem 1.5rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                        <ChevronRight size={20} style={{ transform: 'rotate(180deg)' }} /> Back to Dashboard
                    </button>
                </div>
                
                <div className="book-grid">
                    {filterBySearch(sortedBooks).map(book => (
                        <div key={book.id} className="book-card glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                             <div style={{ width: '100%', aspectRatio: '2/3', borderRadius: '12px', background: `url(${book.imageUrl || 'https://via.placeholder.com/200x300'})`, backgroundSize: 'cover', backgroundPosition: 'center' }}></div>
                             <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{book.title}</h3>
                                <p style={{ color: 'var(--text-secondary)' }}>{book.author}</p>
                                <div style={{ marginTop: 'auto' }}>
                                    <button 
                                        onClick={() => handleBorrow(book.id)} 
                                        disabled={book.format === 'PHYSICAL' && book.availableQuantity <= 0}
                                        className="btn-auth" 
                                        style={{ 
                                            width: '100%',
                                            background: book.format === 'PHYSICAL' && book.availableQuantity <= 0 ? 'var(--glass-border)' : 'var(--accent-blue)',
                                            cursor: book.format === 'PHYSICAL' && book.availableQuantity <= 0 ? 'not-allowed' : 'pointer',
                                            color: book.format === 'PHYSICAL' && book.availableQuantity <= 0 ? 'var(--text-secondary)' : 'white'
                                        }}
                                    >
                                        {book.format === 'PHYSICAL' && book.availableQuantity <= 0 ? 'Out of Stock' : 'Borrow'}
                                    </button>
                                </div>
                             </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="main-content" style={{ padding: 0, background: 'none' }}>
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
                            background: selectedCategory === cat ? 'var(--accent-purple)' : 'rgba(255,255,255,0.05)',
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

            <div className="stats-grid">
                {stats.map((stat, index) => (
                    <div 
                        key={index} 
                        className="stat-card" 
                        style={{ 
                            background: stat.color,
                            boxShadow: `0 15px 30px ${stat.color.includes('grad-purple') ? 'rgba(99, 102, 241, 0.4)' : 
                                       stat.color.includes('grad-blue') ? 'rgba(59, 130, 246, 0.4)' : 
                                       stat.color.includes('grad-pink') ? 'rgba(236, 72, 153, 0.4)' : 
                                       stat.color.includes('grad-orange') ? 'rgba(245, 158, 11, 0.4)' : 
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

            <div style={{ marginBottom: '2.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    <div style={{ padding: '0.6rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', color: 'var(--accent-purple)' }}><Clock size={20}/></div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>My Active Loans</h2>
                </div>
                {borrowedBooks.length === 0 ? (
                    <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        You don't have any active borrowings. Start exploring to borrow your first book!
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                        {borrowedBooks.map(loan => (
                            <div key={loan.id} className="glass-card" style={{ padding: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                <div style={{ width: '60px', height: '80px', borderRadius: '8px', background: `url(${loan.book.imageUrl || 'https://via.placeholder.com/60x80'})`, backgroundSize: 'cover' }}></div>
                                <div style={{ flex: 1 }}>
                                    <h4 style={{ fontSize: '0.9rem', fontWeight: '600', marginBottom: '2px' }}>{loan.book.title}</h4>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>{loan.book.author}</p>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                        <span style={{ fontSize: '0.7rem', color: '#10b981' }}>Issued: {new Date(loan.issueDate).toLocaleDateString()}</span>
                                        <span style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 'bold' }}>Due: {new Date(loan.dueDate).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <BookSection 
                title="Popular Books" 
                icon={<TrendingUp size={20}/>} 
                books={filterBySearch(popularBooks)} 
                onViewAll={() => setViewAllType('popular')}
            />
            <BookSection 
                title="Recently Added" 
                icon={<Sparkles size={20}/>} 
                books={filterBySearch(recentBooks)} 
                onViewAll={() => setViewAllType('recent')}
            />

            <div className="glass-card" style={{ padding: '2rem' }}>
                <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Explore Collection</h2>
                <div className="book-grid">
                    {filterBySearch(books).map(book => (
                        <div key={book.id} className="book-card glass-card">
                            <h3 className="book-title">{book.title}</h3>
                            <p className="book-author">{book.author}</p>
                            {book.format === 'PHYSICAL' && (
                                <p style={{ fontSize: '0.75rem', color: book.availableQuantity > 0 ? '#10b981' : '#ef4444', marginBottom: '1rem' }}>
                                    {book.availableQuantity || 0} copies available
                                </p>
                            )}
                            <button 
                                onClick={() => handleBorrow(book.id)} 
                                disabled={book.format === 'PHYSICAL' && book.availableQuantity <= 0}
                                className="btn-auth" 
                                style={{ 
                                    marginTop: 'auto',
                                    background: book.format === 'PHYSICAL' && book.availableQuantity <= 0 ? 'var(--glass-border)' : 'var(--accent-blue)',
                                    cursor: book.format === 'PHYSICAL' && book.availableQuantity <= 0 ? 'not-allowed' : 'pointer',
                                    color: book.format === 'PHYSICAL' && book.availableQuantity <= 0 ? 'var(--text-secondary)' : 'white'
                                }}
                            >
                                {book.format === 'PHYSICAL' && book.availableQuantity <= 0 ? 'Out of Stock' : 'Borrow'}
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

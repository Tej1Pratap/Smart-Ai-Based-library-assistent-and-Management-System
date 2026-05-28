import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Book, Plus, Search, CheckCircle, Clock, Globe } from 'lucide-react';

const LibrarianDashboard = () => {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [stats, setStats] = useState({ totalBooks: 0, digitalBooks: 0, booksIssued: 0, overdueBooks: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [booksRes, borrowingsRes, statsRes] = await Promise.all([
        axios.get('http://localhost:8080/api/books'),
        axios.get('http://localhost:8080/api/borrowings/active'),
        axios.get('http://localhost:8080/api/admin/stats')
      ]);
      setBooks(booksRes.data.slice(0, 5));
      setIssuedBooks(borrowingsRes.data.slice(0, 5));
      setStats(statsRes.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      alert("Librarian Dashboard failed to connect to backend!");
      setLoading(false);
    }
  };

  const handleReturn = async (id) => {
    try {
      await axios.patch(`http://localhost:8080/api/borrowings/${id}/return`);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const statCards = [
    { label: 'Collection', value: stats.totalBooks, icon: <Book size={24} />, color: 'var(--grad-purple)' },
    { label: 'Active Loans', value: stats.booksIssued, icon: <CheckCircle size={24} />, color: 'var(--grad-blue)' },
    { label: 'Digital Hub', value: stats.digitalBooks, icon: <Globe size={24} />, color: 'var(--grad-cyan)' },
    { label: 'Overdue', value: stats.overdueBooks, icon: <Clock size={24} />, color: 'var(--grad-pink)' },
  ];

  return (
    <div className="main-content" style={{ padding: 0, background: 'none' }}>
      {loading ? (
        <p style={{ textAlign: 'center', padding: '2rem' }}>Loading dashboard data...</p>
      ) : (
        <>
          <div className="stats-grid" style={{ marginBottom: '2rem' }}>
            {statCards.map((stat, index) => (
              <div key={index} className="stat-card" style={{ background: stat.color, minHeight: '130px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="stat-label">{stat.label}</span>
                  {stat.icon}
                </div>
                <span className="stat-value">{stat.value}</span>
              </div>
            ))}
          </div>
          <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.1rem' }}>Recently Added Books</h2>
              <button className="btn-action-small" onClick={() => navigate('/librarian/books')}>View All</button>
            </div>
            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Author</th>
                        <th>Status</th>
                        <th>Category</th>
                      </tr>
                    </thead>
                    <tbody>
                      {books.map((book) => (
                        <tr key={book.id}>
                          <td data-label="ID">{book.id}</td>
                          <td data-label="Title" style={{ fontWeight: '600' }}>{book.title}</td>
                          <td data-label="Author">{book.author}</td>
                          <td data-label="Status">
                            <span className={book.status === 'AVAILABLE' ? 'badge-active' : 'badge-overdue'}>
                              {book.status}
                            </span>
                          </td>
                          <td data-label="Category">{book.category}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.1rem' }}>Active Borrowings</h2>
              <button className="btn-action-small" onClick={() => navigate('/librarian/issued')}>Manage All</button>
            </div>
            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Book Title</th>
                        <th>Borrowed By</th>
                        <th>Due Date</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {issuedBooks.length === 0 ? (
                        <tr><td colSpan="5" style={{ textAlign: 'center', padding: '1rem' }}>No active borrowings.</td></tr>
                      ) : (
                        issuedBooks.map((item) => (
                          <tr key={item.id}>
                            <td data-label="Book Title" style={{ fontWeight: '600' }}>{item.book.title}</td>
                            <td data-label="Borrowed By">{item.user.name}</td>
                            <td data-label="Due Date">{new Date(item.dueDate).toLocaleDateString()}</td>
                            <td data-label="Status"><span className="badge-active">{item.status}</span></td>
                            <td data-label="Action"><button className="btn-action-small" onClick={() => handleReturn(item.id)}>Return</button></td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default LibrarianDashboard;

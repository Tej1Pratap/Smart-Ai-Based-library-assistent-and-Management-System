import React, { useState } from 'react';
import { Search, LogOut, User as UserIcon, Bell, Filter, X, Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const Header = () => {
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ title: '', author: '', category: 'All' });
  const [searchTerm, setSearchTerm] = useState('');
  const user = JSON.parse(localStorage.getItem('user'));

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') {
      const displayName = user?.name || user?.username || user?.email?.split('@')[0] || 'User';
      return `Welcome, ${displayName}`;
    }
    if (path.startsWith('/admin')) return 'Admin Dashboard';
    if (path === '/librarian') return 'Librarian Dashboard';
    if (path === '/settings') return 'Settings';
    if (path === '/admin/users') return 'User Management';
    if (path === '/admin/analytics') return 'Analytics & Reports';
    if (path === '/borrowed') return 'My Borrowed Books';
    if (path === '/recommended') return 'AI Recommendations';
    if (path === '/favorites') return 'My Favorites';
    if (path === '/history') return 'Reading History';
    return 'Library Management';
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    window.dispatchEvent(new CustomEvent('globalSearch', { 
      detail: { type: 'quick', value: val } 
    }));
  };

  const confirmSearch = () => {
    if (searchTerm.trim()) {
      window.dispatchEvent(new CustomEvent('searchConfirmed', { 
        detail: { value: searchTerm } 
      }));
    }
  };

  const applyFilters = () => {
    window.dispatchEvent(new CustomEvent('globalSearch', { 
      detail: { type: 'advanced', value: filters } 
    }));
    // Trigger confirmation for advanced filters too
    window.dispatchEvent(new CustomEvent('searchConfirmed', { 
      detail: { value: filters.title || 'advanced' } 
    }));
    setShowFilters(false);
  };

  return (
    <div className="header" style={{ 
      marginBottom: '0', 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      padding: '0 2rem', 
      height: '70px', 
      borderRadius: '0',
      position: 'relative',
      overflow: 'visible',
      zIndex: 1000,
      background: 'var(--sidebar-bg)',
      color: 'white',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button 
          className="mobile-only" 
          onClick={() => window.dispatchEvent(new CustomEvent('toggleSidebar'))}
          style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', padding: '5px' }}
        >
          <Menu size={24} />
        </button>
        <h1 className="header-title" style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: 0, color: 'white' }}>{getPageTitle()}</h1>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ position: 'relative' }}>
          <div className="search-box" style={{ width: '350px' }}>
            <Search size={18} color="#000000" style={{ cursor: 'pointer' }} onClick={confirmSearch} />
            <input 
              type="text" 
              value={searchTerm} 
              onChange={handleSearch} 
              onKeyDown={(e) => e.key === 'Enter' && confirmSearch()}
              placeholder="Search anything..." 
            />

            <Filter 
              size={18} 
              color={showFilters ? 'var(--accent-purple)' : '#000000'} 
              style={{ cursor: 'pointer' }}
              onClick={() => setShowFilters(!showFilters)}
            />
          </div>

          {showFilters && (
            <div className="glass-card" style={{ position: 'absolute', top: '120%', left: 0, width: '100%', padding: '1.5rem', zIndex: 1000, boxShadow: 'var(--card-shadow)', background: 'rgba(23, 23, 33, 0.98)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'center' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: '600' }}>Search Filters</h4>
                <X size={16} style={{ cursor: 'pointer' }} onClick={() => setShowFilters(false)} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Book Title</label>
                  <input 
                    type="text" 
                    className="input-group" 
                    placeholder="Search by title..." 
                    style={{ fontSize: '0.85rem' }} 
                    value={filters.title}
                    onChange={(e) => setFilters({...filters, title: e.target.value})}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Search by Author</label>
                  <input 
                    type="text" 
                    className="input-group" 
                    placeholder="Author name..." 
                    style={{ fontSize: '0.85rem' }} 
                    value={filters.author}
                    onChange={(e) => setFilters({...filters, author: e.target.value})}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Category</label>
                  <select 
                    style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '0.5rem', outline: 'none' }}
                    value={filters.category}
                    onChange={(e) => setFilters({...filters, category: e.target.value})}
                  >
                    <option value="All">All Categories</option>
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
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="btn-auth" style={{ flex: 1, padding: '0.5rem' }} onClick={applyFilters}>Apply Filters</button>
                  <button 
                    className="btn-action-small" 
                    style={{ padding: '0.5rem' }} 
                    onClick={() => {
                      const reset = { title: '', author: '', category: 'All' };
                      setFilters(reset);
                      window.dispatchEvent(new CustomEvent('globalSearch', { detail: { type: 'advanced', value: reset } }));
                      setShowFilters(false);
                    }}
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', position: 'relative' }}>
          <div style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.1)', borderRadius: '10px', cursor: 'pointer', color: 'white' }}>
            <Bell size={20} />
          </div>
          
          <div 
            onClick={() => setShowDropdown(!showDropdown)}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              cursor: 'pointer',
              padding: '0.4rem 0.8rem',
              borderRadius: '12px',
              background: 'rgba(255,255,255,0.1)',
              color: 'white'
            }}
          >
            <div style={{ 
              width: '32px', 
              height: '32px', 
              borderRadius: '50%', 
              background: 'var(--accent-purple)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              fontSize: '0.9rem',
              fontWeight: 'bold',
              color: 'white'
            }}>
              {user?.email?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span className="desktop-only" style={{ fontSize: '0.9rem', fontWeight: '500' }}>{user?.username || 'Profile'}</span>
          </div>

          {showDropdown && (
            <div className="glass-card" style={{ 
              position: 'absolute', 
              top: '60px', 
              right: '0', 
              width: '200px', 
              padding: '0.5rem', 
              zIndex: 9999, 
              boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
              background: 'rgba(23, 23, 33, 0.95)',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <div style={{ padding: '0.75rem', display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--glass-border)', color: 'white' }}>
                <UserIcon size={16} />
                <span style={{ fontSize: '0.85rem' }}>View Profile</span>
              </div>
              <div 
                onClick={handleLogout}
                style={{ 
                  padding: '0.75rem', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '10px', 
                  color: '#ff4d4d', 
                  cursor: 'pointer',
                  borderRadius: '8px',
                }}
              >
                <LogOut size={16} />
                <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>Logout</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;

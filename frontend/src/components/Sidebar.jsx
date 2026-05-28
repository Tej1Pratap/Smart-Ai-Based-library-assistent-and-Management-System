import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Book, Users, BarChart2, Settings, MessageSquare, Clock, Star, Heart, BookOpen, History, FileText, DollarSign, X, Globe, Sparkles } from 'lucide-react';

const Sidebar = ({ userRole }) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = React.useState(false);

  React.useEffect(() => {
    const handleToggle = () => setIsOpen(prev => !prev);
    window.addEventListener('toggleSidebar', handleToggle);
    return () => window.removeEventListener('toggleSidebar', handleToggle);
  }, []);

  const commonItems = [
    { icon: <Home size={20} />, label: 'Dashboard', path: userRole === 'ADMIN' ? '/admin' : userRole === 'LIBRARIAN' ? '/librarian' : '/dashboard' },
    { icon: <Sparkles size={20} />, label: 'AI Book Assistant', path: '/ai-assistant' },
  ];

  const adminItems = [
    { icon: <Book size={20} />, label: 'Manage Physical Books', path: '/librarian/books' },
    { icon: <FileText size={20} />, label: 'Manage Digital Books', path: '/librarian/digital-books' },
    { icon: <Clock size={20} />, label: 'Issued Books', path: '/librarian/issued' },
    { icon: <Users size={20} />, label: 'Manage Users', path: '/admin/users' },
    { icon: <BarChart2 size={20} />, label: 'Analytics', path: '/admin/analytics' },
    { icon: <Globe size={20} />, label: 'Digital Library Viewer', path: '/pdf-library' },
    { icon: <DollarSign size={20} />, label: 'Manage Fines', path: '/fines' },
  ];

  const librarianItems = [
    { icon: <Book size={20} />, label: 'Manage Physical Books', path: '/librarian/books' },
    { icon: <FileText size={20} />, label: 'Manage Digital Books', path: '/librarian/digital-books' },
    { icon: <Clock size={20} />, label: 'Issued Books', path: '/librarian/issued' },
    { icon: <Users size={20} />, label: 'Manage Users', path: '/admin/users' },
    { icon: <Globe size={20} />, label: 'Digital Library Viewer', path: '/pdf-library' },
    { icon: <DollarSign size={20} />, label: 'Manage Fines', path: '/fines' },
  ];

  const userItems = [
    { icon: <Globe size={20} />, label: 'Digital Library', path: '/pdf-library' },
    { icon: <Clock size={20} />, label: 'My Borrowed', path: '/borrowed' },
    { icon: <Star size={20} />, label: 'Recommended', path: '/recommended' },
    { icon: <Heart size={20} />, label: 'Favorites', path: '/favorites' },
    { icon: <History size={20} />, label: 'Reading History', path: '/history' },
  ];

  const menuItems = [
    ...commonItems,
    ...(userRole === 'USER' ? userItems : []),
    ...(userRole === 'ADMIN' ? adminItems : []),
    ...(userRole === 'LIBRARIAN' ? librarianItems : []),
    ...(userRole === 'USER' ? [{ icon: <DollarSign size={20} />, label: 'My Fines', path: '/fines' }] : []),
    { icon: <Settings size={20} />, label: 'Settings', path: '/settings' },
  ];

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={() => setIsOpen(false)} />}
      <div className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <MessageSquare className="text-white" size={28} />
            <h2 className="logo-text" style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Smart Library</h2>
          </div>
          <button className="mobile-only" onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'white' }}>
            <X size={24} />
          </button>
        </div>
      
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1, overflowY: 'auto' }}>
          {menuItems.map((item, index) => (
            <div 
              key={index} 
              className={`nav-item ${window.location.pathname === item.path ? 'active' : ''}`}
              onClick={() => {
                navigate(item.path);
                setIsOpen(false);
              }}
            >
              {item.icon}
              <span className="nav-label">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default Sidebar;

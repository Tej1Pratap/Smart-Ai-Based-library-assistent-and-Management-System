import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import Dashboard from './components/Dashboard';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ChatAssistant from './components/ChatAssistant';
import './App.css';

import AdminDashboard from './components/AdminDashboard';
import LibrarianDashboard from './components/LibrarianDashboard';
import ManageUsers from './components/ManageUsers';
import ManageBooks from './components/ManageBooks';
import ManageDigitalBooks from './components/ManageDigitalBooks';
import IssuedBooks from './components/IssuedBooks';
import Analytics from './components/Analytics';
import Settings from './components/Settings';
import Favorites from './pages/Favorites';
import ReadingHistory from './pages/ReadingHistory';
import Recommended from './pages/Recommended';
import BorrowedBooks from './pages/BorrowedBooks';
import PdfLibrary from './components/PdfLibrary';
import FinesManagement from './components/FinesManagement';
import AiBookAssistant from './components/AiBookAssistant';

// Toast Notification Component
const Toast = () => {
  const [toasts, setToasts] = React.useState([]);

  React.useEffect(() => {
    const handleToast = (e) => {
      const id = Date.now();
      const newToast = { id, message: e.detail.message, type: e.detail.type || 'info' };
      setToasts(prev => [...prev, newToast]);
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, 4000);
    };
    window.addEventListener('show-toast', handleToast);
    return () => window.removeEventListener('show-toast', handleToast);
  }, []);

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <div key={toast.id} className={`toast ${toast.type}`}>
          {toast.message}
        </div>
      ))}
    </div>
  );
};

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const user = JSON.parse(localStorage.getItem('user'));
  
  React.useEffect(() => {
    document.documentElement.removeAttribute('data-theme');
  }, []);

  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/login" />;
  
  return (
    <div className="app-layout">
      <Toast />
      <Sidebar userRole={user.role} />
      <div className="main-viewport">
        <Header />
        <div className="content-area">
          {children}
        </div>
      </div>
      <ChatAssistant />
    </div>
  );
};


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        
        <Route path="/dashboard" element={
          <ProtectedRoute allowedRoles={['USER']}>
            <Dashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/admin/users" element={
          <ProtectedRoute allowedRoles={['ADMIN', 'LIBRARIAN']}>
            <ManageUsers />
          </ProtectedRoute>
        } />
        
        <Route path="/admin/analytics" element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <Analytics />
          </ProtectedRoute>
        } />

        <Route path="/librarian" element={
          <ProtectedRoute allowedRoles={['LIBRARIAN']}>
            <LibrarianDashboard />
          </ProtectedRoute>
        } />

        <Route path="/librarian/books" element={
          <ProtectedRoute allowedRoles={['ADMIN', 'LIBRARIAN']}>
            <ManageBooks />
          </ProtectedRoute>
        } />

        <Route path="/librarian/digital-books" element={
          <ProtectedRoute allowedRoles={['ADMIN', 'LIBRARIAN']}>
            <ManageDigitalBooks />
          </ProtectedRoute>
        } />

        <Route path="/librarian/issued" element={
          <ProtectedRoute allowedRoles={['ADMIN', 'LIBRARIAN']}>
            <IssuedBooks />
          </ProtectedRoute>
        } />

        <Route path="/pdf-library" element={
          <ProtectedRoute allowedRoles={['ADMIN', 'LIBRARIAN', 'USER']}>
            <PdfLibrary />
          </ProtectedRoute>
        } />

        <Route path="/fines" element={
          <ProtectedRoute allowedRoles={['ADMIN', 'LIBRARIAN', 'USER']}>
            <FinesManagement />
          </ProtectedRoute>
        } />
        
        <Route path="/settings" element={
          <ProtectedRoute allowedRoles={['ADMIN', 'LIBRARIAN', 'USER']}>
            <Settings />
          </ProtectedRoute>
        } />

        <Route path="/ai-assistant" element={
          <ProtectedRoute allowedRoles={['ADMIN', 'LIBRARIAN', 'USER']}>
            <AiBookAssistant />
          </ProtectedRoute>
        } />

        <Route path="/favorites" element={
          <ProtectedRoute allowedRoles={['USER']}>
            <Favorites />
          </ProtectedRoute>
        } />

        <Route path="/history" element={
          <ProtectedRoute allowedRoles={['USER']}>
            <ReadingHistory />
          </ProtectedRoute>
        } />

        <Route path="/recommended" element={
          <ProtectedRoute allowedRoles={['USER']}>
            <Recommended />
          </ProtectedRoute>
        } />

        <Route path="/borrowed" element={
          <ProtectedRoute allowedRoles={['USER']}>
            <BorrowedBooks />
          </ProtectedRoute>
        } />
        
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;

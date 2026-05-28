import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { UserPlus, Trash2, ShieldCheck, Mail, User } from 'lucide-react';

const ManageUsers = () => {
    const currentUser = JSON.parse(localStorage.getItem('user'));
    const defaultRole = currentUser.role === 'ADMIN' ? 'LIBRARIAN' : 'USER';

    const [users, setUsers] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ username: '', email: '', password: '', role: defaultRole });
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/admin/users');
            if (currentUser.role === 'LIBRARIAN') {
                setUsers(response.data.filter(u => u.role === 'USER'));
            } else {
                setUsers(response.data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post('http://localhost:8080/api/admin/createUser', formData);
            if (response.data.error) {
                setMessage(response.data.error);
            } else {
                setMessage("Role: " + formData.role + " created!");
                setShowForm(false);
                fetchUsers();
            }
        } catch (err) {
            setMessage("Failed to create user");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this user?")) return;
        try {
            await axios.delete(`http://localhost:8080/api/admin/users/${id}`);
            fetchUsers();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="main-content" style={{ padding: 0, background: 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.5rem' }}>
                <button className="btn-add" onClick={() => setShowForm(true)}>
                    <UserPlus size={18} /> Add Role
                </button>
            </div>

            {showForm && (
                <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
                    <h3>Create New Account</h3>
                    <form onSubmit={handleCreateUser} className="auth-form" style={{ maxWidth: '400px', marginTop: '1rem' }}>
                        <div className="input-group">
                            <User size={18} />
                            <input type="text" placeholder="Username" required onChange={e => setFormData({...formData, username: e.target.value})} />
                        </div>
                        <div className="input-group">
                            <Mail size={18} />
                            <input type="email" placeholder="Email" required onChange={e => setFormData({...formData, email: e.target.value})} />
                        </div>
                        {currentUser.role === 'ADMIN' && (
                            <div className="input-group">
                                <ShieldCheck size={18} />
                                <select style={{ background: 'transparent', color: 'white', border: 'none', width: '100%', outline: 'none' }} 
                                    onChange={e => setFormData({...formData, role: e.target.value})}>
                                    <option value="LIBRARIAN" style={{ color: 'black' }}>Librarian</option>
                                    <option value="USER" style={{ color: 'black' }}>User</option>
                                    <option value="ADMIN" style={{ color: 'black' }}>Admin</option>
                                </select>
                            </div>
                        )}
                        <div className="input-group">
                            <ShieldCheck size={18} />
                            <input type="password" placeholder="Password" required onChange={e => setFormData({...formData, password: e.target.value})} />
                        </div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button type="submit" className="btn-auth">Create</button>
                            <button type="button" className="btn-action-small" onClick={() => setShowForm(false)}>Cancel</button>
                        </div>
                    </form>
                    {message && <p className="error-text" style={{ marginTop: '1rem' }}>{message}</p>}
                </div>
            )}

            <div className="glass-card" style={{ padding: '1.5rem' }}>
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Username</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u.id}>
                                <td>{u.username}</td>
                                <td>{u.email}</td>
                                <td><span className="badge-active" style={{ background: u.role === 'ADMIN' ? 'rgba(124, 58, 237, 0.2)' : 'rgba(16, 185, 129, 0.1)' }}>{u.role}</span></td>
                                <td>
                                    <button className="btn-action-small" style={{ color: '#ef4444', borderColor: '#ef4444' }} onClick={() => handleDelete(u.id)}>
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ManageUsers;

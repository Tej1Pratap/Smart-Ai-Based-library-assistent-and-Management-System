import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { DollarSign, AlertCircle, CheckCircle, Clock, Search } from 'lucide-react';

const FinesManagement = () => {
    const [user] = useState(JSON.parse(localStorage.getItem('user')));
    const [borrowings, setBorrowings] = useState([]);
    const [loading, setLoading] = useState(true);

    const [activeTab, setActiveTab] = useState('pending');

    useEffect(() => {
        fetchFines();
    }, []);

    const fetchFines = async () => {
        try {
            const url = ['ADMIN', 'LIBRARIAN'].includes(user.role)
                ? 'http://localhost:8080/api/borrowings' 
                : `http://localhost:8080/api/borrowings/user/${user.id}`;
                
            const response = await axios.get(url);
            // Include overdue or those with fines or paid fines
            setBorrowings(response.data.filter(b => b.fineAmount > 0 || b.finePaid || (b.status === 'ACTIVE' && new Date(b.dueDate) < new Date())));
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handlePayFine = async (borrowing) => {
        try {
            // 1. Create order on backend
            const orderRes = await axios.post('http://localhost:8080/api/payments/create-order', {
                borrowingId: borrowing.id
            });
            const { orderId, amount, keyId } = orderRes.data;

            // 2. Open Razorpay Checkout
            const options = {
                key: keyId,
                amount: amount * 100,
                currency: "INR",
                name: "Smart Library Assistant",
                description: `Fine Payment for ${borrowing.book.title}`,
                order_id: orderId,
                handler: async function (response) {
                    try {
                        // 3. Verify on backend
                        await axios.post('http://localhost:8080/api/payments/verify', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            borrowingId: borrowing.id
                        });
                        alert('Payment Successful! Receipt generated.');
                        fetchFines();
                    } catch (verifyErr) {
                        alert(verifyErr.response?.data?.error || 'Payment verification failed');
                    }
                },
                prefill: {
                    name: user.name,
                    email: user.email,
                },
                config: {
                    display: {
                        blocks: {
                            upi: {
                                name: "UPI / QR Code",
                                instruments: [
                                    {
                                        method: "upi",
                                        flows: ["qr", "intent", "collect"]
                                    }
                                ]
                            }
                        },
                        sequence: ["block.upi", "block.other"],
                        preferences: {
                            show_default_blocks: true
                        }
                    }
                },
                theme: {
                    color: "#a855f7"
                }
            };
            
            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response){
                alert("Payment Failed. Reason: " + response.error.description);
            });
            rzp.open();
        } catch (err) {
            alert(err.response?.data?.error || "Failed to initialize payment");
        }
    };

    const pendingFines = borrowings.filter(b => !b.finePaid && b.fineAmount > 0);
    const paidFines = borrowings.filter(b => b.finePaid);
    
    const totalFines = pendingFines.reduce((sum, b) => sum + b.fineAmount, 0);

    return (
        <div className="main-content">
            <div className="header glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <DollarSign size={28} className="text-secondary" />
                    <h1>{['ADMIN', 'LIBRARIAN'].includes(user.role) ? 'Manage Overdue Fines' : 'My Library Fines'}</h1>
                </div>
            </div>

            <div className="stats-grid" style={{ marginBottom: '2.5rem' }}>
                <div className="stat-card glass-card">
                    <span className="stat-label">Outstanding Balance</span>
                    <span className="stat-value" style={{ color: totalFines > 0 ? '#ef4444' : '#10b981' }}>
                        ₹{totalFines.toFixed(2)}
                    </span>
                </div>
                <div className="stat-card glass-card">
                    <span className="stat-label">Overdue Items</span>
                    <span className="stat-value">{borrowings.filter(b => b.status === 'ACTIVE' && !b.finePaid).length}</span>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                <button 
                    onClick={() => setActiveTab('pending')}
                    style={{ padding: '0.75rem 1.5rem', background: activeTab === 'pending' ? 'var(--accent-purple)' : 'rgba(255,255,255,0.05)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                    Pending Fines ({pendingFines.length})
                </button>
                <button 
                    onClick={() => setActiveTab('history')}
                    style={{ padding: '0.75rem 1.5rem', background: activeTab === 'history' ? 'var(--accent-blue)' : 'rgba(255,255,255,0.05)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                    Payment History
                </button>
            </div>

            <div className="glass-card" style={{ padding: '1.5rem' }}>
                {loading ? (
                    <p style={{ textAlign: 'center', padding: '2rem' }}>Loading records...</p>
                ) : (
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Book Title</th>
                                {['ADMIN', 'LIBRARIAN'].includes(user.role) && <th>User</th>}
                                <th>{activeTab === 'pending' ? 'Due Date' : 'Paid Date'}</th>
                                <th>Amount</th>
                                <th>{activeTab === 'pending' ? 'Status' : 'Transaction ID'}</th>
                                {activeTab === 'pending' && <th>Action</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {(activeTab === 'pending' ? pendingFines : paidFines).length === 0 ? (
                                <tr><td colSpan={['ADMIN', 'LIBRARIAN'].includes(user.role) ? 6 : 5} style={{ textAlign: 'center', padding: '2.5rem' }}>No records found in this section.</td></tr>
                            ) : (
                                (activeTab === 'pending' ? pendingFines : paidFines).map(row => (
                                    <tr key={row.id}>
                                        <td>{row.book.title}</td>
                                        {['ADMIN', 'LIBRARIAN'].includes(user.role) && (
                                            <td>{row.user.name} ({row.user.email})</td>
                                        )}
                                        <td>{activeTab === 'pending' ? new Date(row.dueDate).toLocaleDateString() : new Date(row.finePaidDate).toLocaleDateString()}</td>
                                        <td style={{ fontWeight: 'bold' }}>₹{row.fineAmount.toFixed(2)}</td>
                                        <td>
                                            {activeTab === 'pending' ? (
                                                <span className="badge-overdue">UNPAID</span>
                                            ) : (
                                                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{row.paymentId}</span>
                                            )}
                                        </td>
                                        {activeTab === 'pending' && (
                                            <td>
                                                <button 
                                                    className="btn-action-small" 
                                                    style={{ display: 'flex', alignItems: 'center', gap: '5px', borderColor: 'var(--secondary)' }}
                                                    onClick={() => handlePayFine(row)}
                                                >
                                                    <CheckCircle size={14} /> Pay Now
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>
            
            <div className="glass-card" style={{ marginTop: '2rem', padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '4px solid var(--secondary)' }}>
                <AlertCircle size={24} className="text-secondary" />
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    Fines are calculated at a rate of <strong>₹1.00 per day</strong> for overdue physical library books. 
                    Digital PDF books do not accrue any fines or due date penalties.
                </p>
            </div>
        </div>
    );
};

export default FinesManagement;

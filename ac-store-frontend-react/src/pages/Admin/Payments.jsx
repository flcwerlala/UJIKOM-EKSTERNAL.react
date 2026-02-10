import React, { useState, useEffect } from 'react';
import api, { formatRupiah, formatDate } from '../../utils/api';

const AdminPayments = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [notes, setNotes] = useState('');

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        try {
            const { data } = await api.get('/payments');
            setPayments(data.payments);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, action) => {
        if (!window.confirm(`Are you sure you want to ${action}?`)) return;
        try {
            await api.patch(`/payments/${id}/${action}`, { notes });
            setSelectedPayment(null);
            setNotes('');
            fetchPayments();
        } catch (err) {
            console.error(err);
            alert(`${action} failed`);
        }
    };

    if (loading) return <div className="spinner"></div>;

    return (
        <div className="max-w-7xl mx-auto px-5 py-8">
            <h1 className="text-3xl font-bold mb-6 text-dark">Payment Approvals</h1>

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Order ID</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {payments.map(p => (
                                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 text-sm text-gray-700">#{p.order_id}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700 font-medium">{p.customer_name}<br /><span className="text-xs text-gray-400 font-normal">{p.customer_email}</span></td>
                                    <td className="px-6 py-4 text-sm font-bold text-primary">{formatRupiah(p.amount)}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{formatDate(p.created_at)}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase inline-block
                                            ${p.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : ''}
                                            ${['approved', 'paid', 'completed'].includes(p.status) ? 'bg-green-100 text-green-800' : ''}
                                            ${['rejected', 'cancelled'].includes(p.status) ? 'bg-red-100 text-red-800' : ''}
                                        `}>{p.status}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <button className="bg-primary text-white text-xs px-3 py-1.5 rounded hover:bg-primary-dark transition-colors font-semibold shadow-sm" onClick={() => setSelectedPayment(p)}>View</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {selectedPayment && (
                <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center backdrop-blur-sm p-4" onClick={() => setSelectedPayment(null)}>
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 relative animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-4 border-b border-light-gray pb-3">
                            <h2 className="text-xl font-bold text-dark">Review Payment #{selectedPayment.id}</h2>
                            <button onClick={() => setSelectedPayment(null)} className="text-gray-400 hover:text-gray-600 text-3xl leading-none">&times;</button>
                        </div>
                        <div className="mb-4">
                            <img
                                src={selectedPayment.payment_proof}
                                alt="Proof"
                                className="w-full rounded-lg border border-gray-200 shadow-inner max-h-[400px] object-contain bg-gray-50"
                            />
                        </div>
                        {selectedPayment.status === 'pending' && (
                            <>
                                <div className="mb-4">
                                    <label className="block mb-2 font-semibold text-dark">Admin Notes (optional)</label>
                                    <textarea
                                        className="w-full p-2.5 border-2 border-light-gray rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-y min-h-[80px]" value={notes}
                                        onChange={e => setNotes(e.target.value)}
                                        placeholder="Reason for rejection or internal notes..."
                                    ></textarea>
                                </div>
                                <div className="flex gap-4">
                                    <button
                                        className="flex-1 bg-success text-white py-3 rounded-lg font-bold hover:bg-green-600 transition-all shadow-md hover:shadow-lg"
                                        onClick={() => handleAction(selectedPayment.id, 'approve')}
                                    >Approve</button>
                                    <button
                                        className="flex-1 bg-danger text-white py-3 rounded-lg font-bold hover:bg-red-600 transition-all shadow-md hover:shadow-lg"
                                        onClick={() => handleAction(selectedPayment.id, 'reject')}
                                    >Reject</button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPayments;

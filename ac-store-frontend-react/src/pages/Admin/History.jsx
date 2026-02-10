import React, { useState, useEffect } from 'react';
import api, { formatRupiah, formatDate } from '../../utils/api';

const AdminHistory = () => {
    const [history, setHistory] = useState([]);
    const [summary, setSummary] = useState({ total_orders: 0, total_revenue: 0 });
    const [filters, setFilters] = useState({ start_date: '', end_date: '' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filters.start_date) params.append('start_date', filters.start_date);
            if (filters.end_date) params.append('end_date', filters.end_date);

            const { data } = await api.get(`/reports/purchase-history?${params.toString()}`);
            setHistory(data.orders);
            setSummary({ total_orders: data.total_orders, total_revenue: data.total_revenue });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        const token = localStorage.getItem('auth_token');
        const params = new URLSearchParams();
        if (filters.start_date) params.append('start_date', filters.start_date);
        if (filters.end_date) params.append('end_date', filters.end_date);
        params.append('token', token); // Sometimes needed for direct links

        window.open(`http://localhost:8000/api/reports/purchase-history/pdf?${params.toString()}`, '_blank');
    };

    return (
        <div className="max-w-7xl mx-auto px-5 py-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-dark">Purchase History</h1>
                <button className="bg-secondary text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition-all shadow-md hover:shadow-lg flex items-center gap-2" onClick={handleExport}>📄 Export to PDF</button>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div>
                        <label className="block mb-2 font-semibold text-dark">Start Date</label>
                        <input
                            type="date" className="w-full p-2.5 border-2 border-light-gray rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                            value={filters.start_date} onChange={e => setFilters({ ...filters, start_date: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block mb-2 font-semibold text-dark">End Date</label>
                        <input
                            type="date" className="w-full p-2.5 border-2 border-light-gray rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                            value={filters.end_date} onChange={e => setFilters({ ...filters, end_date: e.target.value })}
                        />
                    </div>
                    <button className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-primary-dark transition-all shadow-md" onClick={fetchHistory}>Filter</button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow-md p-6 text-center border-l-4 border-l-primary">
                    <div className="text-4xl font-bold text-primary mb-1">{summary.total_orders}</div>
                    <div className="text-gray-500 font-medium uppercase tracking-wide">Total Orders</div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-6 text-center border-l-4 border-l-success">
                    <div className="text-4xl font-bold text-success mb-1">{formatRupiah(summary.total_revenue)}</div>
                    <div className="text-gray-500 font-medium uppercase tracking-wide">Total Revenue</div>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Order ID</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Items</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Total</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">Loading...</td></tr>
                            ) : history.length === 0 ? (
                                <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No results found</td></tr>
                            ) : history.map(order => (
                                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 text-sm text-gray-700">#{order.id}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700 font-medium">{order.customer_name}<br /><span className="text-xs text-gray-400 font-normal">{order.customer_email}</span></td>
                                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">{order.items.map(i => `${i.product_name} (${i.quantity}x)`).join(', ')}</td>
                                    <td className="px-6 py-4 text-sm font-bold text-primary">{formatRupiah(order.total_price)}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase inline-block
                                            ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : ''}
                                            ${['approved', 'paid', 'completed'].includes(order.status) ? 'bg-green-100 text-green-800' : ''}
                                            ${['rejected', 'cancelled'].includes(order.status) ? 'bg-red-100 text-red-800' : ''}
                                        `}>{order.status}</span>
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

export default AdminHistory;

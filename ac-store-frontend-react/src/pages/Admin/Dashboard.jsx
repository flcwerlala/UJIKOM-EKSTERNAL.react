import React, { useState, useEffect } from 'react';
import api, { formatRupiah } from '../../utils/api';
import { Link } from 'react-router-dom';
import Loading from '../../components/UI/Loading';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        products: 0,
        orders: 0,
        revenue: 0,
        pendingPayments: 0
    });
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [productsRes, ordersRes, paymentsRes] = await Promise.all([
                api.get('/products'),
                api.get('/orders'),
                api.get('/payments')
            ]);

            const orders = ordersRes.data.orders;
            const revenue = orders
                .filter(o => o.status !== 'cancelled')
                .reduce((sum, o) => sum + parseFloat(o.total_price), 0);

            setStats({
                products: productsRes.data.products.length,
                orders: orders.length,
                revenue: revenue,
                pendingPayments: paymentsRes.data.payments.filter(p => p.status === 'pending').length
            });

            setRecentOrders(orders.slice(0, 5));
        } catch (err) {
            console.error('Error fetching dashboard data', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="py-20"><Loading /></div>;

    return (
        <div className="max-w-7xl mx-auto px-5 py-8">
            <h1 className="text-3xl font-bold mb-6 text-dark">Admin Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="rounded-xl shadow-lg p-6 text-white bg-gradient-to-br from-[#667eea] to-[#764ba2]">
                    <div className="text-4xl font-bold mb-1">{stats.products}</div>
                    <div className="text-sm opacity-90 font-medium tracking-wide">Total Products</div>
                </div>
                <div className="rounded-xl shadow-lg p-6 text-white bg-gradient-to-br from-[#f093fb] to-[#f5576c]">
                    <div className="text-4xl font-bold mb-1">{stats.orders}</div>
                    <div className="text-sm opacity-90 font-medium tracking-wide">Total Orders</div>
                </div>
                <div className="rounded-xl shadow-lg p-6 text-white bg-gradient-to-br from-[#4facfe] to-[#00f2fe]">
                    <div className="text-4xl font-bold mb-1">{stats.pendingPayments}</div>
                    <div className="text-sm opacity-90 font-medium tracking-wide">Pending Payments</div>
                </div>
                <div className="rounded-xl shadow-lg p-6 text-white bg-gradient-to-br from-[#43e97b] to-[#38f9d7]">
                    <div className="text-4xl font-bold mb-1">{formatRupiah(stats.revenue)}</div>
                    <div className="text-sm opacity-90 font-medium tracking-wide">Total Revenue</div>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="border-b border-light-gray pb-4 mb-4">
                    <h2 className="text-xl font-bold text-dark">Recent Orders</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">ID</th>
                                <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
                                <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Total</th>
                                <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {recentOrders.map(order => (
                                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-4 py-3 text-sm text-gray-700">#{order.id}</td>
                                    <td className="px-4 py-3 text-sm text-gray-700">{order.customer_name}</td>
                                    <td className="px-4 py-3 text-sm font-semibold text-primary">{formatRupiah(order.total_price)}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase inline-block
                                            ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : ''}
                                            ${['approved', 'paid', 'completed'].includes(order.status) ? 'bg-green-100 text-green-800' : ''}
                                            ${['rejected', 'cancelled'].includes(order.status) ? 'bg-red-100 text-red-800' : ''}
                                        `}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Link to="/admin/history" className="inline-block bg-primary text-white text-xs px-3 py-1.5 rounded hover:bg-primary-dark transition-colors no-underline">View</Link>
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

export default AdminDashboard;

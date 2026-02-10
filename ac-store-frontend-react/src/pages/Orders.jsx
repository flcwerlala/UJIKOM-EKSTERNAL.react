import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { formatRupiah, formatDate } from '../utils/api';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const { data } = await api.get('/orders');
            setOrders(data.orders);
        } catch (err) {
            console.error('Error fetching orders', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="w-10 h-10 border-4 border-light-gray border-t-primary rounded-full animate-spin mx-auto my-10"></div>;

    const statusColors = {
        pending: 'bg-yellow-100 text-yellow-800',
        approved: 'bg-green-100 text-green-800',
        paid: 'bg-green-100 text-green-800',
        completed: 'bg-green-100 text-green-800',
        rejected: 'bg-red-100 text-red-800',
        cancelled: 'bg-red-100 text-red-800',
    };

    return (
        <div className="max-w-7xl mx-auto px-5 py-8">
            <h1 className="text-3xl font-bold mb-6 text-dark">My Orders</h1>
            {orders.length === 0 ? (
                <div className="bg-white rounded-lg shadow-md p-10 text-center">
                    <p className="text-lg text-gray mb-4">No orders yet</p>
                    <Link to="/" className="inline-block bg-gradient-to-r from-primary to-primary-dark text-white px-6 py-2 rounded-lg font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all no-underline">Start Shopping</Link>
                </div>
            ) : (
                orders.map(order => (
                    <div key={order.id} className="bg-white rounded-lg shadow-md p-6 mb-4 flex flex-col md:flex-row justify-between items-center gap-4">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-lg font-bold text-dark">Order #{order.id}</h3>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${statusColors[order.status] || 'bg-gray-100'}`}>{order.status}</span>
                            </div>
                            <p className="text-gray-500 text-sm mb-2">{formatDate(order.created_at)}</p>
                            <div className="text-xl font-bold text-primary">{formatRupiah(order.total_price)}</div>
                        </div>
                        <div className="flex flex-col gap-2 w-full md:w-auto">
                            <Link to={`/payment?order_id=${order.id}`} className="inline-block text-center bg-gradient-to-r from-primary to-primary-dark text-white px-4 py-2 rounded-lg text-sm font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all no-underline">
                                {order.status === 'pending' ? 'Upload Payment' : 'View Payment'}
                            </Link>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default Orders;

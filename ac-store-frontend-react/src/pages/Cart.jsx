import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { formatRupiah } from '../utils/api';

const Cart = () => {
    const navigate = useNavigate();
    const [items, setItems] = useState(JSON.parse(localStorage.getItem('cart') || '[]'));

    const updateQuantity = (id, delta) => {
        const newItems = items.map(item => {
            if (item.id === id) {
                const newQty = Math.max(1, item.quantity + delta);
                return { ...item, quantity: newQty };
            }
            return item;
        });
        setItems(newItems);
        localStorage.setItem('cart', JSON.stringify(newItems));
        window.dispatchEvent(new Event('cart-updated'));
    };

    const removeItem = (id) => {
        const newItems = items.filter(item => item.id !== id);
        setItems(newItems);
        localStorage.setItem('cart', JSON.stringify(newItems));
        window.dispatchEvent(new Event('cart-updated'));
    };

    const [loading, setLoading] = useState(false);

    const handleCheckout = async () => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) {
            alert('Silakan login terlebih dahulu');
            navigate('/login');
            return;
        }

        setLoading(true);
        try {
            const shipping_address = `Nama: ${user.name}\nEmail: ${user.email}\nAlamat: (Belum diatur)`;

            const { data } = await api.post('/orders', {
                items: items.map(i => ({ product_id: i.id, quantity: i.quantity })),
                shipping_address: shipping_address
            });

            localStorage.removeItem('cart');
            window.dispatchEvent(new Event('cart-updated'));
            navigate(`/payment?order_id=${data.order.id}`);
        } catch (err) {
            alert('Gagal memproses pesanan: ' + (err.response?.data?.error || err.message));
        } finally {
            setLoading(false);
        }
    };

    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (items.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow-md p-16 text-center max-w-2xl mx-auto mt-10">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">Keranjang Anda kosong</h2>
                <Link to="/" className="inline-block bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all no-underline">Kembali Belanja</Link>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-5 py-8">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Keranjang Belanja</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
                    {items.map(item => (
                        <div key={item.id} className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0 last:mb-0">
                            <img src={item.image_url || 'https://via.placeholder.com/100'} alt={item.name} className="w-20 h-20 object-cover rounded-lg" />
                            <div className="flex-1">
                                <h3 className="font-semibold text-lg text-gray-800">{item.name}</h3>
                                <div className="text-blue-600 font-bold text-lg">{formatRupiah(item.price)}</div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button className="w-8 h-8 rounded border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors flex items-center justify-center font-bold" onClick={() => updateQuantity(item.id, -1)}>-</button>
                                <span className="w-8 text-center font-semibold">{item.quantity}</span>
                                <button className="w-8 h-8 rounded border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors flex items-center justify-center font-bold" onClick={() => updateQuantity(item.id, 1)}>+</button>
                                <button className="ml-2 w-8 h-8 rounded bg-red-100 text-red-600 hover:bg-red-200 transition-colors flex items-center justify-center" onClick={() => removeItem(item.id)}>🗑️</button>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-white rounded-lg shadow-md p-6 h-fit">
                    <h3 className="text-xl font-bold mb-4 text-gray-800">Ringkasan Pesanan</h3>
                    <div className="flex justify-between mb-2 text-gray-600">
                        <span>Jumlah Barang:</span>
                        <span>{items.reduce((sum, i) => sum + i.quantity, 0)}</span>
                    </div>
                    <div className="flex justify-between mt-4 text-2xl font-extrabold text-gray-800 border-t border-gray-100 pt-4">
                        <span>Total:</span>
                        <span className="text-blue-600">{formatRupiah(total)}</span>
                    </div>
                    <button
                        className="w-full mt-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-lg font-bold hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50"
                        onClick={handleCheckout}
                        disabled={loading}
                    >
                        {loading ? 'Memproses...' : 'Lanjut ke Pembayaran'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Cart;

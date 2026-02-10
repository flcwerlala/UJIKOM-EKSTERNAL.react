import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api, { formatRupiah } from '../utils/api';

const Home = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams] = useSearchParams();
    const search = searchParams.get('search');

    useEffect(() => {
        fetchProducts();
    }, [search]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/products', {
                params: { search }
            });
            setProducts(data.products);
        } catch (err) {
            console.error('Error fetching products', err);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = async (product, isBuyNow = false) => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) {
            alert('Silakan login terlebih dahulu');
            navigate('/login');
            return;
        }

        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        window.dispatchEvent(new Event('cart-updated'));

        if (!isBuyNow) {
            alert('Produk berhasil ditambahkan ke keranjang! Jangan Lupa Di Checkout ya!');
            return;
        }

        try {
            setLoading(true);
            const shipping_address = `Nama: ${user.name}\nEmail: ${user.email}\nAlamat: (Belum diatur)`;

            const { data } = await api.post('/orders', {
                items: cart.map(i => ({ product_id: i.id, quantity: i.quantity })),
                shipping_address: shipping_address
            });

            localStorage.removeItem('cart');
            window.dispatchEvent(new Event('cart-updated'));
            navigate(`/payment?order_id=${data.order.id}`);
        } catch (err) {
            alert('Gagal memproses pesanan otomatis: ' + (err.response?.data?.error || err.message));
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="min-h-screen">
            {/* --- Hero / Banner Section --- */}
            <div className="relative bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 h-[300px] md:h-[350px] flex items-center overflow-hidden mb-10">
                <div className="absolute inset-0 opacity-10">
                    <img
                        src="https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1400"
                        alt="Background"
                        className="w-full h-full object-cover scale-110"
                    />
                </div>
                <div className="relative max-w-7xl mx-auto px-5 w-full flex justify-between items-center text-white">
                    <div className="max-w-xl">
                        <div className="inline-block bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase mb-4">
                            Premium Air Conditioner
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black mb-4 leading-tight">
                            Sejukkan <span className="text-blue-100 italic">Harimu</span>
                        </h1>
                        <p className="text-sm md:text-base opacity-90 max-w-md font-medium">Dapatkan Penawaran Harga terbaik untuk AC dengan garansi resmi yang terpercaya 100%.</p>
                    </div>
                    <div className="hidden lg:block w-[300px] h-[300px] bg-white/10 rounded-full blur-3xl absolute right-10"></div>
                </div>
            </div>

            {/* --- Content Section --- */}
            <div className="max-w-7xl mx-auto px-5 py-4">

                <div className="flex justify-between items-center mb-10">
                    <div className="relative">
                        <h2 className="text-2xl font-black text-gray-800 relative z-10">
                            {search ? `Hasil Pencarian dari: "${search}"` : 'Katalog AC Terbaik'}
                        </h2>
                        <div className="absolute -bottom-1 left-0 w-1/2 h-2 bg-blue-200 -z-0 rounded-full opacity-60"></div>
                    </div>
                    {search && (
                        <button
                            onClick={() => navigate('/')}
                            className="bg-blue-100 text-blue-600 px-4 py-2 rounded-full text-xs font-extrabold hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                        >
                            Reset
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {products.map(product => (
                        <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all group">
                            
                            <div className="relative pt-[100%] overflow-hidden bg-gray-100">
                                <img
                                    src={product.image_url || 'https://via.placeholder.com/300?text=Produk+AIO'}
                                    alt={product.name}
                                    className="absolute top-0 left-0 w-full h-full object-contain p-4 group-hover:scale-110 transition-transform duration-300"
                                />
                                {product.stock > 0 && (
                                    <span className="absolute top-2 left-2 bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded">
                                        STOCK READY
                                    </span>
                                )}
                            </div>

                            <div className="p-4">
                                <p className="text-xs text-gray-400 uppercase font-semibold mb-1">{product.brand}</p>
                                <h3 className="text-sm font-medium text-gray-800 h-10 line-clamp-2 mb-2 group-hover:text-blue-600">
                                    {product.name}
                                </h3>
                                <div className="text-lg font-bold text-red-600 mb-3">
                                    {formatRupiah(product.price)}
                                </div>

                                <div className="flex items-center gap-1 text-[11px] text-gray-500 mb-4">
                                    <span className="flex text-yellow-400">★★★★★</span>
                                    <span>(Tersedia: {product.stock})</span>
                                </div>

                                <div className="space-y-2">
                                    {product.stock > 0 ? (
                                        <>
                                            <button
                                                onClick={() => addToCart(product, false)}
                                                className="w-full py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-2 bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors border border-blue-100"
                                            >
                                                🛒 Tambahkan Ke Keranjang
                                            </button>
                                            <button
                                                onClick={() => addToCart(product, true)}
                                                className="w-full py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-2 bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md transition-all"
                                            >
                                                ⚡ Beli & Bayar Sekarang
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            disabled
                                            className="w-full py-2 rounded-lg font-bold text-xs bg-gray-100 text-gray-400 cursor-not-allowed"
                                        >
                                            Stok sedang kosong :(
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Home;
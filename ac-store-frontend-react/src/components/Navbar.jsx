import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));
  const [cartCount, setCartCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
  };

  useEffect(() => {
    updateCartCount();

    const handleSync = () => {
      setUser(JSON.parse(localStorage.getItem('user')));
      updateCartCount();
    };

    window.addEventListener('cart-updated', handleSync);
    window.addEventListener('storage', handleSync);

    return () => {
      window.removeEventListener('cart-updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const logout = () => {
    localStorage.clear();
    setUser(null);
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/');
    }
  };

  return (
    <header className="w-full bg-white/80 backdrop-blur-md sticky top-0 z-50 font-sans shadow-sm border-b border-blue-50">
      <nav className="max-w-7xl mx-auto px-4 lg:px-6 flex items-center justify-between h-20 gap-4">

        <div className="flex items-center">
          <Link to="/" className="flex flex-col items-center leading-none no-underline group">
            <span className="text-3xl lg:text-4xl font-black tracking-tighter text-blue-500 italic drop-shadow-sm group-hover:scale-105 transition-transform">
              Ac
            </span>
            <span className="text-[9px] lg:text-[10px] font-black text-blue-900 tracking-[0.3em] mt-0.5 uppercase">
              Store
            </span>
          </Link>
        </div>

        <div className="hidden md:flex flex-1 justify-center max-w-lg">
          <form onSubmit={handleSearch} className="relative w-full group">
            <input
              type="text"
              placeholder="Cari AC impianmu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-blue-50/50 border-2 border-blue-100 focus:border-blue-400 focus:bg-white rounded-2xl px-5 py-2 outline-none transition-all text-xs placeholder:text-blue-300 shadow-inner"
            />
            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-500 text-white p-1.5 rounded-xl hover:bg-blue-600 hover:rotate-6 transition-all">
              <span className="text-[10px] block">🔍</span>
            </button>
          </form>
        </div>

        <div className="flex items-center gap-3 lg:gap-6">
          {user?.role !== 'admin' && (
            <Link to="/cart" className="relative group p-2 hover:bg-blue-50 rounded-xl transition-colors">
              <div className="relative">
                <span className="text-xl group-hover:scale-110 transition-transform block">🛒</span>
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-bold shadow-sm ring-2 ring-white">
                    {cartCount}
                  </span>
                )}
              </div>
            </Link>
          )}

          <div className="h-6 w-[1px] bg-gray-200 hidden sm:block"></div>

          {user ? (
            <div className="flex items-center gap-2">
              <div className="text-right hidden sm:block">
                <p className="text-[9px] text-gray-400 font-bold uppercase leading-none mb-0.5">Hai!</p>
                <p className="text-xs font-black text-blue-600 leading-none">{user.name.split(' ')[0]}</p>
              </div>
              <button
                onClick={logout}
                className="bg-blue-50 hover:bg-red-50 text-blue-600 hover:text-red-500 p-2.5 rounded-xl transition-all font-bold text-xs"
                title="Logout"
              >
                KELUAR
              </button>
            </div>
          ) : (
            <Link to="/login" className="flex items-center gap-2 group bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-2xl transition-all shadow-md hover:shadow-lg">
              <span className="text-xs font-black tracking-wider">MASUK</span>
            </Link>
          )}
        </div>
      </nav>

      <div className="md:hidden px-4 pb-4">
        <form onSubmit={handleSearch} className="relative w-full group">
          <input
            type="text"
            placeholder="Cari AC..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-blue-50/50 border-2 border-blue-100 rounded-2xl px-5 py-2 outline-none text-xs"
          />
          <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-500 text-white p-1.5 rounded-xl">
            🔍
          </button>
        </form>
      </div>

      <div className="border-t border-gray-100 hidden lg:block">
        <div className="max-w-7xl mx-auto px-6">
          <ul className="flex items-center gap-8 m-0 p-0 h-12">
            {user?.role === 'admin' ? (
              <>
                <NavItem to="/admin" label="Dashboard Admin" />
                <NavItem to="/admin/products" label="Kelola Produk" />
                <NavItem to="/admin/payments" label="Konfirmasi Bayar" />
                <NavItem to="/admin/history" label="Laporan Penjualan" />
              </>
            ) : (
              <>
                <NavItem to="/" label="Beranda" />
                <NavItem to="/orders" label="Pesanan Saya" />
                <NavItem to="/about" label="Tentang Kami" />
                <NavItem to="/testimonials" label="Testimoni" />
              </>
            )}
          </ul>
        </div>
      </div>
    </header >
  );
};

const NavItem = ({ to, label, isHot }) => (
  <li className="list-none flex items-center h-full">
    <Link
      to={to}
      className="text-[12px] font-bold text-gray-700 no-underline tracking-wide uppercase flex items-center gap-1 hover:text-blue-600 transition-colors h-full border-b-2 border-transparent hover:border-blue-600"
    >
      {label}
      {isHot && (
        <span className="bg-red-500 text-white text-[8px] px-1.5 py-0.5 rounded-sm animate-pulse ml-1">
          HOT
        </span>
      )}
    </Link>
  </li>
);

export default Navbar;
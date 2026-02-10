import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';

const Login = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const { data } = await api.post('/login', { email, password });
            localStorage.setItem('auth_token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            if (data.user.role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/');
            }
            window.location.reload(); // Refresh to update Navbar
        } catch (err) {
            setError(err.response?.data?.error || 'Login gagal');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center min-h-[80vh]">
            <div className="bg-white rounded-lg shadow-md p-8 w-full max-w-md">
                <h1 className="text-center mb-6 text-3xl font-bold text-dark">Login</h1>
                {error && <div className="bg-red-100 text-red-800 rounded-lg p-3 mb-4">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="mb-5">
                        <label className="block mb-2 font-semibold text-dark">Email</label>
                        <input
                            type="email"
                            className="w-full p-3 border-2 border-light-gray rounded-lg text-base transition-colors focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="mb-5">
                        <label className="block mb-2 font-semibold text-dark">Password</label>
                        <input
                            type="password"
                            className="w-full p-3 border-2 border-light-gray rounded-lg text-base transition-colors focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="w-full py-2.5 rounded-lg border-0 font-semibold text-white bg-gradient-to-r from-primary to-primary-dark hover:shadow-lg hover:-translate-y-0.5 transition-all mb-4" disabled={loading}>
                        {loading ? 'Masuk...' : 'Masuk'}
                    </button>
                    <p className="text-center mt-2 text-gray">
                        Belum punya akun? <Link to="/register" className="text-primary hover:text-primary-dark font-semibold no-underline">Daftar di sini</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Login;

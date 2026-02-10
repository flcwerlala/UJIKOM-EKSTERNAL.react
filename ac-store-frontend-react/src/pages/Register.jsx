import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        address: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const { data } = await api.post('/register', formData);
            localStorage.setItem('auth_token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            navigate('/');
            window.location.reload();
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center min-h-[80vh] py-10">
            <div className="bg-white rounded-lg shadow-md p-8 w-full max-w-lg">
                <h1 className="text-center mb-6 text-3xl font-bold text-dark">Register</h1>
                {error && <div className="bg-red-100 text-red-800 rounded-lg p-3 mb-4">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="mb-5">
                        <label className="block mb-2 font-semibold text-dark">Name</label>
                        <input
                            type="text"
                            className="w-full p-3 border-2 border-light-gray rounded-lg text-base transition-colors focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                    </div>
                    <div className="mb-5">
                        <label className="block mb-2 font-semibold text-dark">Email</label>
                        <input
                            type="email"
                            className="w-full p-3 border-2 border-light-gray rounded-lg text-base transition-colors focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                    </div>
                    <div className="mb-5">
                        <label className="block mb-2 font-semibold text-dark">Password</label>
                        <input
                            type="password"
                            className="w-full p-3 border-2 border-light-gray rounded-lg text-base transition-colors focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                    </div>
                    <div className="mb-5">
                        <label className="block mb-2 font-semibold text-dark">Phone</label>
                        <input
                            type="text"
                            className="w-full p-3 border-2 border-light-gray rounded-lg text-base transition-colors focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                    </div>
                    <div className="mb-5">
                        <label className="block mb-2 font-semibold text-dark">Address</label>
                        <textarea
                            className="w-full p-3 border-2 border-light-gray rounded-lg text-base transition-colors focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none resize-y min-h-[100px]"
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        ></textarea>
                    </div>
                    <button type="submit" className="w-full py-2.5 rounded-lg border-0 font-semibold text-white bg-gradient-to-r from-primary to-primary-dark hover:shadow-lg hover:-translate-y-0.5 transition-all mb-4" disabled={loading}>
                        {loading ? 'Registering...' : 'Register'}
                    </button>
                    <p className="text-center mt-2 text-gray">
                        Already have an account? <Link to="/login" className="text-primary hover:text-primary-dark font-semibold no-underline">Login here</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Register;

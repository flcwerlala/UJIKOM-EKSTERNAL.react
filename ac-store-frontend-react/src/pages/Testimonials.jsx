import React, { useState, useEffect, useMemo } from 'react';
import api from '../utils/api';
import Loading from '../components/UI/Loading';
import ErrorMessage from '../components/UI/Error';
import TestimonialForm from '../components/TestimonialForm';
import { useApp } from '../context/AppContext';

const Testimonials = () => {
    const { showError } = useApp();
    const [testimonials, setTestimonials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState('');
    const [editData, setEditData] = useState(null);

    useEffect(() => {
        fetchTestimonials();
    }, []);

    const fetchTestimonials = async () => {
        setLoading(true);
        setError('');
        try {
            const { data } = await api.get('/testimonials');
            setTestimonials(data.testimonials);
        } catch (err) {
            const msg = 'Gagal memuat testimoni. Silakan coba lagi nanti.';
            setError(msg);
            showError(msg);
        } finally {
            setLoading(false);
        }
    };

    // Optimasi: Memproses data menggunakan useMemo
    const displayTestimonials = useMemo(() => {
        return [...testimonials].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }, [testimonials]);

    const handleAdd = async (formData) => {
        setActionLoading(true);
        try {
            await api.post('/testimonials', formData);
            fetchTestimonials();
            alert('Terima kasih atas testimoni Anda!');
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Gagal mengirim testimoni';
            showError(errorMsg);
        } finally {
            setActionLoading(false);
        }
    };

    const handleUpdate = async (formData) => {
        setActionLoading(true);
        try {
            await api.put(`/testimonials/${editData.id}`, formData);
            setEditData(null);
            fetchTestimonials();
            alert('Testimoni berhasil diperbarui!');
        } catch (err) {
            showError('Gagal memperbarui testimoni');
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Hapus testimoni ini?')) return;

        setActionLoading(true);
        try {
            await api.delete(`/testimonials/${id}`);
            fetchTestimonials();
        } catch (err) {
            showError('Gagal menghapus testimoni');
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <div className="max-w-7xl mx-auto px-5 py-20"><Loading /></div>;

    return (
        <div className="bg-gray-50 min-h-screen pb-20">
            <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white py-16">
                <div className="max-w-7xl mx-auto px-5 relative z-10">
                    <div className="inline-block bg-white/20 backdrop-blur-md px-5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase mb-4 text-white">
                        Customer Voice
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black mb-4 leading-tight text-white">
                        💬 Testimoni <span className="text-blue-100 italic">Pelanggan</span>
                    </h1>
                    <p className="text-lg md:text-xl text-blue-50 opacity-90 max-w-2xl font-medium">Apa kata mereka tentang layanan AC Store?</p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-5 py-12">
                <div className="grid lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-1">
                        <div className="sticky top-24">
                            <TestimonialForm
                                onSubmit={editData ? handleUpdate : handleAdd}
                                initialData={editData}
                                loading={actionLoading}
                            />
                        </div>
                    </div>

                    <div className="lg:col-span-2">
                        {error && <ErrorMessage message={error} onRetry={fetchTestimonials} />}

                        {!loading && displayTestimonials.length === 0 && (
                            <div className="bg-white p-10 rounded-xl text-center border border-dashed border-gray-300">
                                <p className="text-gray-500">Belum ada testimoni. Jadi yang pertama memberikan ulasan!</p>
                            </div>
                        )}

                        <div className="space-y-6">
                            {displayTestimonials.map(item => (
                                <div key={item.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h4 className="font-bold text-gray-800 text-lg">{item.name}</h4>
                                            <div className="flex text-yellow-400 text-sm mt-1">
                                                {Array.from({ length: item.rating }).map((_, i) => <span key={i}>★</span>)}
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setEditData(item)}
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="Edit"
                                            >
                                                ✏️
                                            </button>
                                            <button
                                                onClick={() => handleDelete(item.id)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Hapus"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-gray-600 leading-relaxed italic">"{item.message}"</p>
                                    <div className="mt-4 pt-4 border-t border-gray-50 text-[11px] text-gray-400 font-medium uppercase">
                                        Dikirim pada: {new Date(item.created_at).toLocaleDateString('id-ID')}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Testimonials;

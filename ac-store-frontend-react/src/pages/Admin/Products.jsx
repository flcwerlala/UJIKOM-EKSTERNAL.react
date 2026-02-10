import React, { useState, useEffect } from 'react';
import api, { formatRupiah } from '../../utils/api';

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        id: null,
        name: '',
        brand: '',
        price: '',
        stock: '',
        description: '',
        image_url: ''
    });

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const { data } = await api.get('/products');
            setProducts(data.products);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (product) => {
        setFormData(product);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure?')) return;
        try {
            await api.delete(`/products/${id}`);
            fetchProducts();
        } catch (err) {
            console.error(err);
            alert('Delete failed');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (formData.id) {
                await api.put(`/products/${formData.id}`, formData);
            } else {
                await api.post('/products', formData);
            }
            setShowModal(false);
            fetchProducts();
            setFormData({ id: null, name: '', brand: '', price: '', stock: '', description: '', image_url: '' });
        } catch (err) {
            console.error(err);
            alert('Save failed');
        }
    };

    if (loading) return <div className="w-10 h-10 border-4 border-light-gray border-t-primary rounded-full animate-spin mx-auto my-10"></div>;

    return (
        <div className="max-w-7xl mx-auto px-5 py-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-dark">Manage Products</h1>
                <button className="bg-gradient-to-r from-primary to-primary-dark text-white px-4 py-2 rounded-lg font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all" onClick={() => setShowModal(true)}>+ Add Product</button>
            </div>

            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Image</th>
                                <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Brand</th>
                                <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Price</th>
                                <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Stock</th>
                                <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {products.map(p => (
                                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4"><img src={p.image_url || 'https://via.placeholder.com/50'} alt={p.name} className="w-12 h-12 rounded object-cover border border-gray-200" /></td>
                                    <td className="px-6 py-4 text-sm font-medium text-dark">{p.name}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{p.brand}</td>
                                    <td className="px-6 py-4 text-sm font-bold text-primary">{formatRupiah(p.price)}</td>
                                    <td className="px-6 py-4 text-sm text-gray-800">{p.stock}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            <button className="border border-primary text-primary px-3 py-1 rounded text-xs font-semibold hover:bg-primary hover:text-white transition-colors" onClick={() => handleEdit(p)}>Edit</button>
                                            <button className="bg-red-100 text-red-600 px-3 py-1 rounded text-xs font-semibold hover:bg-red-200 transition-colors" onClick={() => handleDelete(p.id)}>Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center backdrop-blur-sm p-4" onClick={() => setShowModal(false)}>
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 relative animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-6 border-b border-light-gray pb-4">
                            <h2 className="text-2xl font-bold text-dark">{formData.id ? 'Edit' : 'Add'} Product</h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-3xl leading-none">&times;</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="block mb-2 font-semibold text-dark">Name</label>
                                <input
                                    type="text" className="w-full p-2.5 border-2 border-light-gray rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })} required
                                />
                            </div>
                            <div className="mb-4">
                                <label className="block mb-2 font-semibold text-dark">Brand</label>
                                <input
                                    type="text" className="w-full p-2.5 border-2 border-light-gray rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" value={formData.brand}
                                    onChange={e => setFormData({ ...formData, brand: e.target.value })} required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className="block mb-2 font-semibold text-dark">Price</label>
                                    <input
                                        type="number" className="w-full p-2.5 border-2 border-light-gray rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: e.target.value })} required
                                    />
                                </div>
                                <div>
                                    <label className="block mb-2 font-semibold text-dark">Stock</label>
                                    <input
                                        type="number" className="w-full p-2.5 border-2 border-light-gray rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" value={formData.stock}
                                        onChange={e => setFormData({ ...formData, stock: e.target.value })} required
                                    />
                                </div>
                            </div>
                            <div className="mb-4">
                                <label className="block mb-2 font-semibold text-dark">Description</label>
                                <textarea
                                    className="w-full p-2.5 border-2 border-light-gray rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-y min-h-[100px]" value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                ></textarea>
                            </div>
                            <div className="mb-6">
                                <label className="block mb-2 font-semibold text-dark">Image URL</label>
                                <input
                                    type="text" className="w-full p-2.5 border-2 border-light-gray rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" value={formData.image_url}
                                    onChange={e => setFormData({ ...formData, image_url: e.target.value })}
                                />
                            </div>
                            <button type="submit" className="w-full bg-gradient-to-r from-primary to-primary-dark text-white py-3 rounded-lg font-bold hover:shadow-lg hover:-translate-y-0.5 transition-all">Save</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminProducts;

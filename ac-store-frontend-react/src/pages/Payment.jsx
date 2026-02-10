import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api, { formatRupiah } from '../utils/api';

const Payment = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const orderId = searchParams.get('order_id');

    const [order, setOrder] = useState(null);
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
    const [processingMidtrans, setProcessingMidtrans] = useState(false);

    useEffect(() => {
        if (orderId) fetchOrder();

        // Load Midtrans Snap script
        const script = document.createElement('script');
        script.src = 'https://app.sandbox.midtrans.com/snap/snap.js';
        script.setAttribute('data-client-key', 'Mid-client-Z_Vt2Br8IfbSE5Fg');
        document.body.appendChild(script);

        return () => {
            document.body.removeChild(script);
        };
    }, [orderId]);

    const fetchOrder = async () => {
        try {
            const { data } = await api.get(`/orders/${orderId}`);
            setOrder(data.order);
        } catch (err) {
            alert('Pesanan tidak ditemukan');
            navigate('/orders');
        } finally {
            setLoading(false);
        }
    };

    const handleBankTransferUpload = async (e) => {
        e.preventDefault();
        if (!file) return alert('Silakan pilih file');

        setUploading(true);
        const formData = new FormData();
        formData.append('order_id', orderId);
        formData.append('amount', order.total_price);
        formData.append('payment_method', 'bank_transfer');
        formData.append('payment_proof', file);

        try {
            await api.post('/payments', formData);
            alert('Bukti pembayaran berhasil diunggah!');
            fetchOrder();
        } catch (err) {
            alert(err.response?.data?.error || 'Unggah gagal');
        } finally {
            setUploading(false);
        }
    };

    const handleMidtransPayment = async () => {
        setProcessingMidtrans(true);
        try {
            const { data } = await api.post('/payments/midtrans/create', {
                order_id: orderId
            });

            // Open Midtrans Snap popup
            window.snap.pay(data.token, {
                onSuccess: function (result) {
                    console.log('Payment success:', result);
                    alert('Pembayaran berhasil!');
                    fetchOrder();
                },
                onPending: function (result) {
                    console.log('Payment pending:', result);
                    alert('Pembayaran sedang diproses. Silakan selesaikan pembayaran Anda.');
                    fetchOrder();
                },
                onError: function (result) {
                    console.log('Payment error:', result);
                    alert('Pembayaran gagal. Silakan coba lagi.');
                },
                onClose: function () {
                    console.log('Payment popup closed');
                    setProcessingMidtrans(false);
                    alert('Pembayaran dibatalkan. Silakan lakukan pengulangan pembayaran jika Anda ingin melanjutkan.');
                }
            });
        } catch (err) {
            alert(err.response?.data?.error || 'Gagal membuat pembayaran');
            setProcessingMidtrans(false);
        }
    };

    if (loading) return <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto my-10"></div>;

    const statusColors = {
        pending: 'bg-yellow-100 text-yellow-800',
        approved: 'bg-green-100 text-green-800',
        paid: 'bg-green-100 text-green-800',
        completed: 'bg-green-100 text-green-800',
        rejected: 'bg-red-100 text-red-800',
        cancelled: 'bg-red-100 text-red-800',
    };

    const hasPayment = order?.payment;

    return (
        <div className="max-w-7xl mx-auto px-5 py-8">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Pembayaran untuk Pesanan #{orderId}</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white rounded-lg shadow-md p-8">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Pilih Metode Pembayaran</h2>

                    {hasPayment ? (
                        <div className={`rounded-lg p-6 mt-4 border shadow-sm ${order.payment.status === 'approved' ? 'bg-green-50 text-green-800 border-green-200' :
                            order.payment.status === 'rejected' ? 'bg-red-50 text-red-800 border-red-200' :
                                'bg-yellow-50 text-yellow-800 border-yellow-200'
                            }`}>
                            <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
                                {order.payment.status === 'approved' ? '✅ Pembayaran Berhasil' :
                                    order.payment.status === 'rejected' ? '❌ Pembayaran Ditolak' :
                                        '⏳ Menunggu Konfirmasi'}
                            </h3>

                            {/* Pesan khusus untuk Midtrans yang dibatalkan/pending */}
                            {order.payment.payment_method === 'midtrans' && order.payment.status === 'pending' && (
                                <div className="mb-6 p-4 bg-orange-100 text-orange-800 rounded-lg border border-orange-200">
                                    <p className="font-bold mb-1">Gagal melakukan pembayaran!</p>
                                    <p className="text-sm">Silakan lakukan pembayaran ulang atau selesaikan pembayaran di jendela Midtrans.</p>
                                </div>
                            )}

                            <div className="space-y-3 mb-6">
                                <p className="flex justify-between border-b pb-2 border-current border-opacity-10">
                                    <span>Metode:</span>
                                    <span className="font-bold">{order.payment.payment_method === 'midtrans' ? 'Midtrans (Otomatis)' : 'Transfer Bank (Manual)'}</span>
                                </p>
                                <p className="flex justify-between border-b pb-2 border-current border-opacity-10">
                                    <span>Status:</span>
                                    <span className="font-bold uppercase">{order.payment.status}</span>
                                </p>
                            </div>

                            {/* Tombol Bayar Ulang jika Midtrans Pending/Rejected */}
                            {(order.payment.payment_method === 'midtrans' && order.payment.status === 'pending') || order.payment.status === 'rejected' ? (
                                <button
                                    onClick={handleMidtransPayment}
                                    disabled={processingMidtrans}
                                    className="w-full py-3 rounded-lg border-0 font-bold text-white bg-gradient-to-r from-blue-600 to-blue-800 hover:shadow-lg transition-all"
                                >
                                    {processingMidtrans ? 'Memproses...' : '🔄 Lakukan Pembayaran Ulang'}
                                </button>
                            ) : null}

                            {order.payment.payment_method === 'bank_transfer' && order.payment.payment_proof && (
                                <div className="mt-4">
                                    <p className="text-sm font-bold mb-2">Bukti yang diunggah:</p>
                                    <img src={order.payment.payment_proof} alt="Proof" className="max-w-full rounded-lg border shadow-inner" />
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="mb-6">
                                <div className="flex gap-4 mb-4">
                                    <button
                                        onClick={() => setPaymentMethod('bank_transfer')}
                                        className={`flex-1 py-3 px-4 rounded-lg border-2 font-semibold transition-all ${paymentMethod === 'bank_transfer'
                                            ? 'border-blue-600 bg-blue-600 text-white'
                                            : 'border-gray-200 bg-white text-gray-700 hover:border-blue-600'
                                            }`}
                                    >
                                        🏦 Transfer Bank
                                    </button>
                                    <button
                                        onClick={() => setPaymentMethod('midtrans')}
                                        className={`flex-1 py-3 px-4 rounded-lg border-2 font-semibold transition-all ${paymentMethod === 'midtrans'
                                            ? 'border-blue-600 bg-blue-600 text-white'
                                            : 'border-gray-200 bg-white text-gray-700 hover:border-blue-600'
                                            }`}
                                    >
                                        💳 Midtrans
                                    </button>
                                </div>
                            </div>

                            {paymentMethod === 'bank_transfer' ? (
                                <>
                                    <div className="bg-blue-50 text-blue-800 rounded-lg p-4 mb-6 border border-blue-100">
                                        Silakan transfer <strong>{formatRupiah(order?.total_price)}</strong> ke:<br /><br />
                                        <strong>Bank BCA:</strong> 1234567890 (AC Store)<br />
                                        <strong>Bank Mandiri:</strong> 0987654321 (AC Store)
                                    </div>
                                    <form onSubmit={handleBankTransferUpload} className="mt-4">
                                        <h3 className="font-bold text-lg mb-4 text-gray-800">Unggah Bukti Pembayaran</h3>
                                        <div className="mb-5">
                                            <label className="block mb-2 font-semibold text-gray-700">Bukti Transfer (Gambar)</label>
                                            <input
                                                type="file" className="w-full p-2 border-2 border-gray-100 rounded-lg text-base" accept="image/*"
                                                onChange={e => setFile(e.target.files[0])} required
                                            />
                                        </div>
                                        <button type="submit" className="w-full py-3 rounded-lg border-0 font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed" disabled={uploading}>
                                            {uploading ? 'Mengunggah...' : 'Kirim Bukti'}
                                        </button>
                                    </form>
                                </>
                            ) : (
                                <>
                                    <div className="bg-purple-50 text-purple-800 rounded-lg p-4 mb-6 border border-purple-100">
                                        <p className="mb-3">Bayar dengan aman melalui Midtrans. Kami menerima:</p>
                                        <ul className="list-disc list-inside space-y-1">
                                            <li>Kartu Kredit/Debit (Visa, Mastercard, JCB)</li>
                                            <li>E-Wallets (GoPay, OVO, DANA, ShopeePay)</li>
                                            <li>Transfer Bank (BCA, Mandiri, BNI, BRI, Permata)</li>
                                            <li>Gerai Retail (Alfamart, Indomaret)</li>
                                        </ul>
                                    </div>
                                    <button
                                        onClick={handleMidtransPayment}
                                        className="w-full py-3 rounded-lg border-0 font-semibold text-white bg-gradient-to-r from-purple-600 to-purple-800 hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                        disabled={processingMidtrans}
                                    >
                                        {processingMidtrans ? 'Memproses...' : '💳 Bayar dengan Midtrans'}
                                    </button>
                                </>
                            )}
                        </>
                    )}
                </div>

                <div className="bg-white rounded-lg shadow-md p-8 h-fit">
                    <h3 className="text-xl font-bold mb-4 text-gray-800">Ringkasan Pesanan</h3>
                    <div className="mt-2 space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600">ID Pesanan:</span>
                            <span className="font-bold">#{orderId}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600">Status:</span>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${statusColors[order?.status] || 'bg-gray-100'}`}>{order?.status}</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-gray-100 pt-4">
                            <span className="text-xl font-bold text-gray-800">Total Harga:</span>
                            <span className="text-2xl font-extrabold text-blue-600">{formatRupiah(order?.total_price)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Payment;

import React from 'react';

const About = () => {
    return (
        <div className="bg-gray-50 min-h-screen">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16">
                <div className="max-w-7xl mx-auto px-5 relative z-10">
                    <div className="inline-block bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase mb-4">
                        Know Us Better
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black mb-4 leading-tight text-white">
                        Tentang <span className="text-blue-100 italic">Kami</span>
                    </h1>
                    <p className="text-lg md:text-xl text-blue-50 opacity-90 max-w-2xl font-medium">Solusi Pendingin Ruangan Terpercaya Sejak 2015</p>
                </div>
            </div>

            {/* Content Section */}
            <div className="max-w-7xl mx-auto px-5 py-12">
                {/* Profil Toko */}
                <div className="bg-white rounded-lg shadow-md p-8 mb-8">
                    <h2 className="text-3xl font-bold text-gray-800 mb-6 border-l-4 border-blue-600 pl-4">
                        Profil Toko
                    </h2>
                    <div className="space-y-4 text-gray-700 leading-relaxed">
                        <p className="text-lg">
                            <strong className="text-blue-600">AC Store</strong> adalah toko spesialis penjualan AC (Air Conditioner)
                            yang telah berdiri sejak tahun <strong>2015</strong>. Kami berkomitmen untuk menyediakan berbagai
                            jenis AC berkualitas tinggi dengan harga terjangkau untuk memenuhi kebutuhan pendingin ruangan Anda.
                        </p>
                        <p className="text-lg">
                            Selama lebih dari <strong>9 tahun</strong> melayani pelanggan, kami telah membangun kepercayaan
                            melalui produk berkualitas dan pelayanan yang memuaskan. Kami bangga telah bekerja sama dengan
                            berbagai merek AC ternama seperti:
                        </p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-6">
                            {['Daikin', 'Panasonic', 'Sharp', 'Gree', 'Samsung', 'LG', 'Mitsubishi', 'Polytron'].map(brand => (
                                <div key={brand} className="bg-blue-50 border-2 border-blue-100 rounded-lg p-4 text-center font-bold text-blue-700">
                                    {brand}
                                </div>
                            ))}
                        </div>
                        <p className="text-lg">
                            Kami menjamin semua produk yang kami jual adalah <strong>100% original</strong> dengan
                            <strong> garansi resmi</strong> dari distributor AC.
                        </p>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-8 mb-8">
                    <h2 className="text-3xl font-bold text-gray-800 mb-6 border-l-4 border-blue-600 pl-4">
                        Jam Operasional
                    </h2>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-4 bg-green-50 border-l-4 border-green-500 rounded">
                                <span className="font-semibold text-gray-700">Senin - Jumat</span>
                                <span className="text-green-700 font-bold">BUKA</span>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-yellow-50 border-l-4 border-yellow-500 rounded">
                                <span className="font-semibold text-gray-700">Sabtu</span>
                                <span className="text-yellow-700 font-bold">PACKING BARANG </span>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-red-50 border-l-4 border-red-500 rounded">
                                <span className="font-semibold text-gray-700">Minggu</span>
                                <span className="text-red-700 font-bold">LIBUR</span>
                            </div>
                        </div>
                        <div className="bg-blue-50 p-6 rounded-lg border-2 border-blue-100">
                            <h3 className="font-bold text-lg text-blue-800 mb-3">⏰ Jam Aktif Admin</h3>
                            <p className="text-gray-700 text-lg">
                                <strong>Senin - Jumat:</strong><br />
                                06:00 - 20:00 WIB
                            </p>

                            <p className="text-gray-600 text-sm mt-3">
                                * Sabtu khusus untuk packing dan pengiriman barang
                            </p>
                            <p className="text-gray-600 text-sm mt-3">
                                * Pengiriman barang dilakukan 2-3 hari setelah pemesanan (3 hari paling lama, jika ada kendala akan diberitahukan lebih lanjut)
                            </p>
                        </div>
                    </div>
                </div>

                {/* Lokasi Toko */}
                <div className="bg-white rounded-lg shadow-md p-8">
                    <h2 className="text-3xl font-bold text-gray-800 mb-6 border-l-4 border-blue-600 pl-4">
                        Lokasi Toko Offline
                    </h2>
                    <div className="grid md:grid-cols-2 gap-8">
                        <div>
                            <div className="bg-blue-50 p-6 rounded-lg border-2 border-blue-100 mb-4">
                                <h3 className="font-bold text-lg text-blue-800 mb-3">📍 Alamat</h3>
                                <p className="text-gray-700 leading-relaxed">
                                    Perumahan Puri Adika Blok FG 05 Jampang,<br />
                                    Kec. Gn. Sindur, Kabupaten Bogor,<br />
                                    Jawa Barat 16340
                                </p>
                            </div>
                            <div className="bg-green-50 p-6 rounded-lg border-2 border-green-100">
                                <h3 className="font-bold text-lg text-green-800 mb-3">📞 Kontak</h3>
                                <p className="text-gray-700">
                                    <strong>Telepon:</strong> 085691963958<br />
                                    <strong>Email:</strong> info@acstore.com
                                </p>
                            </div>
                        </div>
                        <div>
                            <iframe
                                src="https://maps.google.com/maps?q=Perumahan%20Puri%20Adika%20Blok%20FG%2005%20Jampang%2C%20Kec.%20Gn.%20Sindur%2C%20Kabupaten%20Bogor%2C%20Jawa%20Barat%2016340&t=&z=15&ie=UTF8&iwloc=&output=embed"
                                width="100%"
                                height="350"
                                style={{ border: 0 }}
                                allowFullScreen=""
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                className="rounded-lg shadow-md"
                            ></iframe>
                        </div>
                    </div>
                </div>

                {/* Keunggulan */}
                <div className="mt-8 grid md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-lg shadow-md p-6 text-center">
                        <div className="text-6xl mb-4">✅</div>
                        <h3 className="font-bold text-lg text-gray-800 mb-2">Produk Original</h3>
                        <p className="text-gray-600 text-sm">100% original dengan garansi resmi</p>
                    </div>
                    <div className="bg-white rounded-lg shadow-md p-6 text-center">
                        <div className="text-6xl mb-4">🚚</div>
                        <h3 className="font-bold text-lg text-gray-800 mb-2">Pengiriman Aman</h3>
                        <p className="text-gray-600 text-sm">Packing rapi dan Pengiriman terpercaya</p>
                    </div>
                    <div className="bg-white rounded-lg shadow-md p-6 text-center">
                        <div className="text-6xl mb-4">💰</div>
                        <h3 className="font-bold text-lg text-gray-800 mb-2">Harga Kompetitif</h3>
                        <p className="text-gray-600 text-sm">Harga terbaik dengan kualitas terjamin</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default About;

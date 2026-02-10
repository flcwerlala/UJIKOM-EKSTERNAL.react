const mysql = require('mysql2/promise');

const products = [
    {
        name: 'Daikin Inverter Flash 1 PK',
        brand: 'Daikin',
        price: 5200000,
        stock: 15,
        description: 'AC Daikin Inverter Flash 1 PK (FTKQ25UVM4). Hemat listrik, dingin lebih cepat, dan tahan lama. Dilengkapi mode Low Watt dan filter anti-bakteri.',
        image_url: 'https://images.unsplash.com/photo-1614631446505-131454b9df3b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YWlyJTIwY29uZGl0aW9uZXJ8ZW58MHx8MHx8fDA%3D'
    },
    {
        name: 'Panasonic Standard Non-Inverter 1/2 PK',
        brand: 'Panasonic',
        price: 3450000,
        stock: 20,
        description: 'AC Panasonic Standard 1/2 PK (CS-ZN5WKP). Pendinginan cepat dengan iAuto, R32 ramah lingkungan, dan hemat energi bintang 4.',
        image_url: 'https://images.unsplash.com/photo-1545622384-bad35d97d025?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8YWlyJTIwY29uZGl0aW9uZXJ8ZW58MHx8MHx8fDA%3D'
    },
    {
        name: 'Sharp Plasmacluster Sayonara Panas 1 PK',
        brand: 'Sharp',
        price: 4100000,
        stock: 12,
        description: 'AC Sharp 1 PK dengan teknologi Plasmacluster Ion HD 7000. Membunuh virus dan bakteri di udara. Coanda Airflow untuk pendinginan yang lembut.',
        image_url: 'https://plus.unsplash.com/premium_photo-1677103216892-0b25e792c306?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8YWlyJTIwY29uZGl0aW9uZXJ8ZW58MHx8MHx8fDA%3D'
    },
    {
        name: 'Gree Low Watt MOO5 1 PK',
        brand: 'Gree',
        price: 3800000,
        stock: 25,
        description: 'AC Gree 1 PK seri MOO5. Low watt hanya 660 Watt. Triple Protection (tahan api, anti bocor, anti temperatur tinggi). Garansi kompresor 10 tahun.',
        image_url: 'https://images.unsplash.com/photo-1507767931442-9727fa167876?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fGFpciUyMGNvbmRpdGlvbmVyfGVufDB8fDB8fHww'
    },
    {
        name: 'Samsung WindFree Lite 1.5 PK',
        brand: 'Samsung',
        price: 6500000,
        stock: 8,
        description: 'AC Samsung WindFree 1.5 PK. Dingin tanpa hembusan angin langsung yang menggigil. Hemat energi hingga 73% dengan Digital Inverter Boost.',
        image_url: 'https://images.unsplash.com/photo-1577732986475-2ce0cece25d8?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTV8fGFpciUyMGNvbmRpdGlvbmVyfGVufDB8fDB8fHww'
    },
    {
        name: 'LG Dual Inverter 2 PK',
        brand: 'LG',
        price: 8200000,
        stock: 5,
        description: 'AC LG Dual Inverter 2 PK. Pendinginan 40% lebih cepat dengan hemat listrik hingga 70%. Dilengkapi Watt Control dan ThinQ App control.',
        image_url: 'https://images.unsplash.com/photo-1555677987-24a9c680879f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjZ8fGFpciUyMGNvbmRpdGlvbmVyfGVufDB8fDB8fHww'
    },
    {
        name: 'Mitsubishi Electric Inverter 1 PK',
        brand: 'Mitsubishi',
        price: 5800000,
        stock: 10,
        description: 'AC Mitsubishi Electric JP Series 1 PK. Kualitas Jepang yang tangguh. Low noise operation dan Easy Clean design untuk perawatan mudah.',
        image_url: 'https://images.unsplash.com/photo-1632009230571-0ce70acbd454?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NTZ8fGFpciUyMGNvbmRpdGlvbmVyfGVufDB8fDB8fHww'
    },
    {
        name: 'Polytron Neuva Ice 1/2 PK',
        brand: 'Polytron',
        price: 2900000,
        stock: 30,
        description: 'AC Polytron Neuva Ice 1/2 PK. Pendinginan super cepat (Fast Cooling). High EER bintang 4. Dilengkapi HEPA filter.',
        image_url: 'https://images.unsplash.com/photo-1620919137021-d1c97042c13d?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NTV8fGFpciUyMGNvbmRpdGlvbmVyfGVufDB8fDB8fHww'
    }
];

async function seed() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'ac_store'
    });

    try {
        console.log('Connected to database...');

        await connection.query('SELECT 1 FROM products LIMIT 1');

        console.log('Seeding products...');
        for (const p of products) {
            await connection.execute(
                'INSERT INTO products (name, brand, price, stock, description, image_url) VALUES (?, ?, ?, ?, ?, ?)',
                [p.name, p.brand, p.price, p.stock, p.description, p.image_url]
            );
        }

        console.log(`Successfully added ${products.length} products.`);

    } catch (err) {
        console.error('Error seeding data:', err);
    } finally {
        await connection.end();
    }
}

seed();

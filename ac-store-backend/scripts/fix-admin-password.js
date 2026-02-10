const mysql = require('mysql2/promise');
require('dotenv').config();

async function updateAdminPassword() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'ac_store'
        });

        console.log('Connected to database...');

        // Update admin password with the correct hash
        const newHash = '$2b$10$DXJ64v.pIfWr6ywN4cpyZuMRGXsNypDvMqAbb7EJ.SloSGchXtmaW';
        const [result] = await connection.execute(
            'UPDATE users SET password = ? WHERE email = ?',
            [newHash, 'admin@acstore.com']
        );

        if (result.affectedRows > 0) {
            console.log('✓ Admin password updated successfully!');
            console.log('  Email: admin@acstore.com');
            console.log('  Password: admin123');
        } else {
            console.log('⚠ No admin user found with email admin@acstore.com');
            console.log('Creating admin user...');

            await connection.execute(
                'INSERT INTO users (name, email, password, role, phone, address) VALUES (?, ?, ?, ?, ?, ?)',
                ['Admin User', 'admin@acstore.com', newHash, 'admin', '081234567890', 'Jl. Admin No. 1']
            );

            console.log('✓ Admin user created successfully!');
            console.log('  Email: admin@acstore.com');
            console.log('  Password: admin123');
        }

        await connection.end();
        console.log('\nYou can now login with:');
        console.log('  Email: admin@acstore.com');
        console.log('  Password: admin123');

    } catch (error) {
        console.error('Error updating admin password:', error.message);
        process.exit(1);
    }
}

updateAdminPassword();

const mysql = require('mysql2/promise');
require('dotenv').config({ path: '../.env' });

async function testConnection() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || '',
            database: process.env.DB_NAME || 'ac_store'
        });
        console.log('Connected to database successfully');

        const [tables] = await connection.query('SHOW TABLES');
        console.log('Tables:', JSON.stringify(tables));

        const [users] = await connection.query('SELECT id, name, email, role FROM users');
        console.log('Users:', JSON.stringify(users));

        await connection.end();
    } catch (err) {
        console.error('Database Connection Error:', err.message);
    }
}

testConnection();

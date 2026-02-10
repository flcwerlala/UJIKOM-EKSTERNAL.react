const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function setup() {
    console.log('Attempting to connect to MySQL...');
    try {
        const connection = await mysql.createConnection({
            host: '127.0.0.1',
            user: 'root',
            password: ''
        });

        console.log('Connected to MySQL server.');

        const sqlPath = path.join(__dirname, '../database', 'ac_store.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        await connection.end();

        const multiConnection = await mysql.createConnection({
            host: '127.0.0.1',
            user: 'root',
            password: '',
            multipleStatements: true
        });

        console.log('Executing schema...');
        await multiConnection.query(sql);
        console.log('Database setup completed successfully.');
        await multiConnection.end();

    } catch (err) {
        console.error('Setup failed.');
        console.error(JSON.stringify(err, Object.getOwnPropertyNames(err), 2));
    }
}

setup();

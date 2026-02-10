const mysql = require('mysql2/promise');
require('dotenv').config();

async function updatePaymentsTable() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'ac_store'
        });

        console.log('Connected to database...');

        try {
            await connection.execute(
                `ALTER TABLE payments 
                ADD COLUMN payment_method ENUM('bank_transfer', 'midtrans') DEFAULT 'bank_transfer' 
                AFTER amount`
            );
            console.log('✓ Added payment_method column');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('⚠ payment_method column already exists');
            } else {
                throw err;
            }
        }

        try {
            await connection.execute(
                `ALTER TABLE payments 
                ADD COLUMN midtrans_transaction_id VARCHAR(255) 
                AFTER payment_proof`
            );
            console.log('✓ Added midtrans_transaction_id column');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('⚠ midtrans_transaction_id column already exists');
            } else {
                throw err;
            }
        }

        try {
            await connection.execute(
                `ALTER TABLE payments 
                ADD COLUMN midtrans_payment_type VARCHAR(50) 
                AFTER midtrans_transaction_id`
            );
            console.log('✓ Added midtrans_payment_type column');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('⚠ midtrans_payment_type column already exists');
            } else {
                throw err;
            }
        }

        await connection.end();
        console.log('\n✓ Database migration completed successfully!');

    } catch (error) {
        console.error('Error updating payments table:', error.message);
        process.exit(1);
    }
}

updatePaymentsTable();

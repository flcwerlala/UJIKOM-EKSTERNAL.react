const { snap, core } = require('../config/midtrans');
const crypto = require('crypto');

const uploadPaymentProof = async (req, res) => {
    const { order_id, amount, payment_method } = req.body;
    if (!order_id || !amount) return res.status(400).json({ error: 'Order ID and amount are required' });
    if (!req.file) return res.status(400).json({ error: 'Payment proof file is required' });

    try {
        const [orderRows] = await req.app.locals.db.query('SELECT * FROM orders WHERE id = ?', [order_id]);
        const order = orderRows[0];
        if (!order) return res.status(404).json({ error: 'Order not found' });
        if (req.user.role !== 'admin' && order.user_id !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });

        const [existing] = await req.app.locals.db.query('SELECT * FROM payments WHERE order_id = ?', [order_id]);
        if (existing.length > 0) return res.status(400).json({ error: 'Payment already submitted' });

        const proofUrl = `http://localhost:8000/uploads/${req.file.filename}`;
        await req.app.locals.db.query(
            'INSERT INTO payments (order_id, amount, payment_method, payment_proof, status) VALUES (?, ?, ?, ?, "pending")',
            [order_id, amount, payment_method || 'bank_transfer', proofUrl]
        );

        res.status(201).json({ message: 'Payment proof uploaded successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const createMidtransTransaction = async (req, res) => {
    const { order_id } = req.body;

    try {
        const [orderRows] = await req.app.locals.db.query(
            'SELECT o.*, u.name, u.email, u.phone FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = ?',
            [order_id]
        );
        const order = orderRows[0];
        if (!order) return res.status(404).json({ error: 'Pesanan tidak ditemukan' });
        if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
            return res.status(403).json({ error: 'Tidak memiliki otoritas' });
        }

        const [existing] = await req.app.locals.db.query('SELECT * FROM payments WHERE order_id = ?', [order_id]);
        if (existing.length > 0) {
            const p = existing[0];
            if ((p.payment_method === 'midtrans' && p.status === 'pending') || p.status === 'rejected') {
                await req.app.locals.db.query('DELETE FROM payments WHERE id = ?', [p.id]);
            } else {
                return res.status(400).json({ error: 'Pembayaran sudah ada atau sedang diproses' });
            }
        }

        const [items] = await req.app.locals.db.query(
            'SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?',
            [order_id]
        );

        const parameter = {
            transaction_details: {
                order_id: `ORDER-${order_id}-${Date.now()}`,
                gross_amount: parseInt(order.total_price)
            },
            customer_details: {
                first_name: order.name,
                email: order.email,
                phone: order.phone || '08123456789'
            },
            item_details: items.map(item => ({
                id: item.product_id,
                price: parseInt(item.price),
                quantity: item.quantity,
                name: item.name
            })),
            callbacks: {
                finish: `http://localhost:5173/orders`,
                error: `http://localhost:5173/payment?order_id=${order_id}`,
                pending: `http://localhost:5173/payment?order_id=${order_id}`
            }
        };

        const transaction = await snap.createTransaction(parameter);

        await req.app.locals.db.query(
            'INSERT INTO payments (order_id, amount, payment_method, midtrans_transaction_id, status) VALUES (?, ?, ?, ?, ?)',
            [order_id, order.total_price, 'midtrans', parameter.transaction_details.order_id, 'pending']
        );

        res.json({
            token: transaction.token,
            redirect_url: transaction.redirect_url,
            transaction_id: parameter.transaction_details.order_id
        });
    } catch (err) {
        console.error('Midtrans error:', err);
        res.status(500).json({ error: err.message || 'Gagal membuat transaksi' });
    }
};

const handleMidtransNotification = async (req, res) => {
    try {
        const notification = req.body;
        const orderId = notification.order_id;
        const transactionStatus = notification.transaction_status;
        const fraudStatus = notification.fraud_status;
        const paymentType = notification.payment_type;

        const serverKey = process.env.MIDTRANS_SERVER_KEY;
        const signatureKey = notification.signature_key;
        const hash = crypto.createHash('sha512')
            .update(`${orderId}${notification.status_code}${notification.gross_amount}${serverKey}`)
            .digest('hex');

        if (signatureKey !== hash) {
            return res.status(403).json({ error: 'Invalid signature' });
        }

        console.log('Midtrans notification:', notification);

        const connection = await req.app.locals.db.getConnection();
        await connection.beginTransaction();

        try {
            const [paymentRows] = await connection.query(
                'SELECT * FROM payments WHERE midtrans_transaction_id = ?',
                [orderId]
            );

            if (paymentRows.length === 0) {
                await connection.rollback();
                return res.status(404).json({ error: 'Payment not found' });
            }

            const payment = paymentRows[0];
            let paymentStatus = 'pending';
            let orderStatus = 'pending';

            if (transactionStatus === 'capture') {
                if (fraudStatus === 'accept') {
                    paymentStatus = 'approved';
                    orderStatus = 'paid';
                }
            } else if (transactionStatus === 'settlement') {
                paymentStatus = 'approved';
                orderStatus = 'paid';
            } else if (transactionStatus === 'cancel' || transactionStatus === 'deny' || transactionStatus === 'expire') {
                paymentStatus = 'rejected';
                orderStatus = 'cancelled';
            } else if (transactionStatus === 'pending') {
                paymentStatus = 'pending';
                orderStatus = 'pending';
            }

            await connection.query(
                'UPDATE payments SET status = ?, midtrans_payment_type = ?, approved_at = NOW() WHERE id = ?',
                [paymentStatus, paymentType, payment.id]
            );

            await connection.query(
                'UPDATE orders SET status = ? WHERE id = ?',
                [orderStatus, payment.order_id]
            );

            await connection.commit();
            res.json({ message: 'Notification processed' });
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error('Notification error:', err);
        res.status(500).json({ error: err.message });
    }
};

const getMidtransStatus = async (req, res) => {
    const { order_id } = req.params;

    try {
        const [paymentRows] = await req.app.locals.db.query(
            'SELECT * FROM payments WHERE order_id = ? AND payment_method = ?',
            [order_id, 'midtrans']
        );

        if (paymentRows.length === 0) {
            return res.status(404).json({ error: 'Midtrans payment not found' });
        }

        const payment = paymentRows[0];
        const status = await core.transaction.status(payment.midtrans_transaction_id);

        res.json({
            payment_status: payment.status,
            midtrans_status: status
        });
    } catch (err) {
        console.error('Status check error:', err);
        res.status(500).json({ error: err.message });
    }
};

const getAllPayments = async (req, res) => {
    try {
        let query = `
            SELECT p.*, o.id as order_id, u.name as customer_name, u.email as customer_email,
                   o.total_price as order_total, o.status as order_status
            FROM payments p
            LEFT JOIN orders o ON p.order_id = o.id
            LEFT JOIN users u ON o.user_id = u.id
        `;
        let params = [];

        if (req.user.role !== 'admin') {
            query += ' WHERE o.user_id = ?';
            params.push(req.user.id);
        }
        query += ' ORDER BY p.created_at DESC';

        const [payments] = await req.app.locals.db.query(query, params);
        res.json({ payments });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const approvePayment = async (req, res) => {
    const { notes } = req.body;
    const connection = await req.app.locals.db.getConnection();
    await connection.beginTransaction();

    try {
        const [payRows] = await connection.query('SELECT * FROM payments WHERE id = ?', [req.params.id]);
        const payment = payRows[0];
        if (!payment) return res.status(404).json({ error: 'Payment not found' });
        if (payment.status !== 'pending') return res.status(400).json({ error: 'Payment already processed' });

        await connection.query(
            'UPDATE payments SET status = "approved", approved_by = ?, approved_at = NOW(), notes = ? WHERE id = ?',
            [req.user.id, notes || '', req.params.id]
        );
        await connection.query('UPDATE orders SET status = "paid" WHERE id = ?', [payment.order_id]);

        await connection.commit();
        res.json({ message: 'Payment approved successfully' });
    } catch (err) {
        await connection.rollback();
        res.status(500).json({ error: err.message });
    } finally {
        connection.release();
    }
};

const rejectPayment = async (req, res) => {
    const { notes } = req.body;
    const connection = await req.app.locals.db.getConnection();
    await connection.beginTransaction();

    try {
        const [payRows] = await connection.query('SELECT * FROM payments WHERE id = ?', [req.params.id]);
        const payment = payRows[0];
        if (!payment) return res.status(404).json({ error: 'Payment not found' });
        if (payment.status !== 'pending') return res.status(400).json({ error: 'Payment already processed' });

        await connection.query(
            'UPDATE payments SET status = "rejected", approved_by = ?, approved_at = NOW(), notes = ? WHERE id = ?',
            [req.user.id, notes || '', req.params.id]
        );
        await connection.query('UPDATE orders SET status = "cancelled" WHERE id = ?', [payment.order_id]);

        await connection.commit();
        res.json({ message: 'Payment rejected' });
    } catch (err) {
        await connection.rollback();
        res.status(500).json({ error: err.message });
    } finally {
        connection.release();
    }
};

module.exports = {
    uploadPaymentProof,
    createMidtransTransaction,
    handleMidtransNotification,
    getMidtransStatus,
    getAllPayments,
    approvePayment,
    rejectPayment
};

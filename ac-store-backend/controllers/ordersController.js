const createOrder = async (req, res) => {
    const { items, shipping_address } = req.body;
    if (!items || !shipping_address || items.length === 0) {
        return res.status(400).json({ error: 'Items and shipping address are required' });
    }

    const connection = await req.app.locals.db.getConnection();
    await connection.beginTransaction();

    try {
        let total = 0;
        const [orderResult] = await connection.query(
            'INSERT INTO orders (user_id, total_price, shipping_address, status) VALUES (?, 0, ?, "pending")',
            [req.user.id, shipping_address]
        );
        const orderId = orderResult.insertId;

        for (const item of items) {
            const [productRows] = await connection.query('SELECT * FROM products WHERE id = ?', [item.product_id]);
            const product = productRows[0];
            if (!product) throw new Error(`Product ${item.product_id} not found`);
            if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${product.name}`);

            const itemTotal = product.price * item.quantity;
            total += itemTotal;

            await connection.query(
                'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
                [orderId, item.product_id, item.quantity, product.price]
            );
            await connection.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
        }

        await connection.query('UPDATE orders SET total_price = ? WHERE id = ?', [total, orderId]);
        await connection.commit();

        const [finalOrderRows] = await connection.query('SELECT * FROM orders WHERE id = ?', [orderId]);
        res.status(201).json({ message: 'Order created successfully', order: finalOrderRows[0] });
    } catch (err) {
        await connection.rollback();
        res.status(400).json({ error: err.message });
    } finally {
        connection.release();
    }
};

const getAllOrders = async (req, res) => {
    try {
        let query = 'SELECT o.*, u.name as customer_name, u.email as customer_email FROM orders o LEFT JOIN users u ON o.user_id = u.id';
        let params = [];

        if (req.user.role !== 'admin') {
            query += ' WHERE o.user_id = ?';
            params.push(req.user.id);
        }
        query += ' ORDER BY o.created_at DESC';

        const [orders] = await req.app.locals.db.query(query, params);

        for (let order of orders) {
            const [items] = await req.app.locals.db.query(
                'SELECT oi.*, p.name as product_name, p.brand FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?',
                [order.id]
            );
            order.items = items;
        }

        res.json({ orders });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getOrderById = async (req, res) => {
    try {
        const [orderRows] = await req.app.locals.db.query(
            'SELECT o.*, u.name as customer_name, u.email as customer_email FROM orders o LEFT JOIN users u ON o.user_id = u.id WHERE o.id = ?',
            [req.params.id]
        );
        const order = orderRows[0];
        if (!order) return res.status(404).json({ error: 'Order not found' });

        if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        const [items] = await req.app.locals.db.query(
            'SELECT oi.*, p.name as product_name, p.brand FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?',
            [order.id]
        );
        order.items = items;

        const [payments] = await req.app.locals.db.query('SELECT * FROM payments WHERE order_id = ?', [order.id]);
        order.payment = payments[0] || null;

        res.json({ order });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateOrderStatus = async (req, res) => {
    const { status } = req.body;
    const validStatuses = ['pending', 'paid', 'processing', 'shipped', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Invalid status' });

    try {
        const [result] = await req.app.locals.db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Order not found' });
        res.json({ message: 'Order status updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    createOrder,
    getAllOrders,
    getOrderById,
    updateOrderStatus
};

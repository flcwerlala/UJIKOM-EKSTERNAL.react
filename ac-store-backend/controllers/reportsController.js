const getPurchaseHistory = async (req, res) => {
    const { start_date, end_date } = req.query;
    let query = `
        SELECT o.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone,
               p.status as payment_status, p.approved_at
        FROM orders o
        LEFT JOIN users u ON o.user_id = u.id
        LEFT JOIN payments p ON o.id = p.order_id
        WHERE 1=1
    `;
    let params = [];

    if (start_date) {
        query += ' AND o.created_at >= ?';
        params.push(`${start_date} 00:00:00`);
    }
    if (end_date) {
        query += ' AND o.created_at <= ?';
        params.push(`${end_date} 23:59:59`);
    }
    query += ' ORDER BY o.created_at DESC';

    try {
        const [orders] = await req.app.locals.db.query(query, params);

        for (let order of orders) {
            const [items] = await req.app.locals.db.query(
                'SELECT oi.*, p.name as product_name, p.brand FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?',
                [order.id]
            );
            order.items = items;
        }

        const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(o.total_price), 0);
        res.json({ orders, total_orders: orders.length, total_revenue: totalRevenue });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getPurchaseHistoryPdf = async (req, res) => {
    const { start_date, end_date } = req.query;

    let query = `
        SELECT o.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone,
               p.status as payment_status, p.approved_at
        FROM orders o
        LEFT JOIN users u ON o.user_id = u.id
        LEFT JOIN payments p ON o.id = p.order_id
        WHERE 1=1
    `;
    let params = [];
    if (start_date) { query += ' AND o.created_at >= ?'; params.push(`${start_date} 00:00:00`); }
    if (end_date) { query += ' AND o.created_at <= ?'; params.push(`${end_date} 23:59:59`); }
    query += ' ORDER BY o.created_at DESC';

    try {
        const [orders] = await req.app.locals.db.query(query, params);
        for (let order of orders) {
            const [items] = await req.app.locals.db.query(
                'SELECT oi.*, p.name as product_name, p.brand FROM order_items oi LEFT JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?',
                [order.id]
            );
            order.items = items;
        }

        let totalRevenue = 0;
        let rowsHtml = orders.map(order => {
            totalRevenue += parseFloat(order.total_price);
            const itemsText = order.items.map(i => `${i.product_name} (${i.quantity}x)`).join(', ');
            return `
                <tr>
                    <td>${order.id}</td>
                    <td>${order.customer_name}<br><small>${order.customer_email}</small></td>
                    <td>${new Date(order.created_at).toLocaleDateString()}</td>
                    <td>${itemsText}</td>
                    <td>Rp ${parseInt(order.total_price).toLocaleString()}</td>
                    <td>${order.status}</td>
                    <td>${order.payment_status || 'No Payment'}</td>
                </tr>
            `;
        }).join('');

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Purchase History Report</title>
                <style>
                    body { font-family: Arial, sans-serif; font-size: 12px; }
                    h1 { text-align: center; color: #333; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                    th { background-color: #4CAF50; color: white; }
                    .total { font-weight: bold; background-color: #f0f0f0; }
                </style>
            </head>
            <body onload="window.print()">
                <h1>Purchase History Report</h1>
                <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
                <p><strong>Period:</strong> ${start_date || 'All'} to ${end_date || 'All'}</p>
                <table>
                    <thead>
                        <tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Payment</th></tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                        <tr class="total">
                            <td colspan="4" style="text-align: right;"><strong>TOTAL:</strong></td>
                            <td><strong>Rp ${totalRevenue.toLocaleString()}</strong></td>
                            <td colspan="2"></td>
                        </tr>
                    </tbody>
                </table>
            </body>
            </html>
        `;

        res.setHeader('Content-Type', 'text/html');
        res.send(html);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    getPurchaseHistory,
    getPurchaseHistoryPdf
};

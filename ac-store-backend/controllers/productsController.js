const getAllProducts = async (req, res) => {
    try {
        const { search, minPrice, maxPrice, brand, sort } = req.query;
        let sql = 'SELECT * FROM products WHERE 1=1';
        const params = [];

        if (search) {
            sql += ' AND (name LIKE ? OR description LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }
        if (minPrice) {
            sql += ' AND price >= ?';
            params.push(minPrice);
        }
        if (maxPrice) {
            sql += ' AND price <= ?';
            params.push(maxPrice);
        }
        if (brand) {
            sql += ' AND brand = ?';
            params.push(brand);
        }

        if (sort === 'price_asc') {
            sql += ' ORDER BY price ASC';
        } else if (sort === 'price_desc') {
            sql += ' ORDER BY price DESC';
        } else {
            sql += ' ORDER BY created_at DESC';
        }

        const [products] = await req.app.locals.db.query(sql, params);
        res.json({ products });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getProductById = async (req, res) => {
    try {
        const [rows] = await req.app.locals.db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Product not found' });
        res.json({ product: rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const createProduct = async (req, res) => {
    const { name, brand, price, stock, description } = req.body;
    let image_url = req.body.image_url;

    if (req.file) {
        image_url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    if (!name || !brand || !price) return res.status(400).json({ error: 'Name, brand, and valid price are required' });

    try {
        const [result] = await req.app.locals.db.query(
            'INSERT INTO products (name, brand, price, stock, description, image_url) VALUES (?, ?, ?, ?, ?, ?)',
            [name, brand, price, stock, description, image_url]
        );
        const [rows] = await req.app.locals.db.query('SELECT * FROM products WHERE id = ?', [result.insertId]);
        res.status(201).json({ message: 'Product created successfully', product: rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateProduct = async (req, res) => {
    const { name, brand, price, stock, description } = req.body;
    let image_url = req.body.image_url;

    if (req.file) {
        image_url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    try {
        const [rows] = await req.app.locals.db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Product not found' });

        const p = rows[0];
        const finalImage = image_url || p.image_url;

        await req.app.locals.db.query(
            'UPDATE products SET name = ?, brand = ?, price = ?, stock = ?, description = ?, image_url = ? WHERE id = ?',
            [name || p.name, brand || p.brand, price || p.price, stock || p.stock, description || p.description, finalImage, req.params.id]
        );
        const [updated] = await req.app.locals.db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
        res.json({ message: 'Product updated successfully', product: updated[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const [result] = await req.app.locals.db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Product not found' });
        res.json({ message: 'Product deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};

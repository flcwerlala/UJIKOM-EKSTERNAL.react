const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const register = async (req, res) => {
    const { name, email, password, phone, address } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    try {
        const [existing] = await req.app.locals.db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const token = crypto.randomBytes(32).toString('hex');

        const [result] = await req.app.locals.db.query(
            'INSERT INTO users (name, email, password, phone, address, remember_token, role) VALUES (?, ?, ?, ?, ?, ?, "customer")',
            [name, email, hashedPassword, phone || '', address || '', token]
        );

        res.status(201).json({
            message: 'Registration successful',
            user: { id: result.insertId, name, email, role: 'customer' },
            token
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    try {
        const [rows] = await req.app.locals.db.query('SELECT * FROM users WHERE email = ?', [email]);
        const user = rows[0];

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = crypto.randomBytes(32).toString('hex');
        await req.app.locals.db.query('UPDATE users SET remember_token = ? WHERE id = ?', [token, user.id]);

        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                address: user.address
            },
            token
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const logout = async (req, res) => {
    try {
        await req.app.locals.db.query('UPDATE users SET remember_token = NULL WHERE id = ?', [req.user.id]);
        res.json({ message: 'Logout successful' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getUser = (req, res) => {
    const { id, name, email, role, phone, address } = req.user;
    res.json({ id, name, email, role, phone, address });
};

module.exports = {
    register,
    login,
    logout,
    getUser
};

const requireAuth = async (req, res, next) => {
    let token = null;
    const authHeader = req.headers.authorization;

    if (authHeader) {
        token = authHeader.replace('Bearer ', '');
    } else if (req.query.token) {
        token = req.query.token;
    }

    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
        const [rows] = await req.app.locals.db.query('SELECT * FROM users WHERE remember_token = ?', [token]);

        if (rows.length === 0) return res.status(401).json({ error: 'Unauthorized' });

        req.user = rows[0];
        next();
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const requireAdmin = async (req, res, next) => {
    await requireAuth(req, res, () => {
        if (!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
        next();
    });
};

module.exports = { requireAuth, requireAdmin };

const getAllTestimonials = async (req, res) => {
    try {
        const [rows] = await req.app.locals.db.query('SELECT * FROM testimonials ORDER BY created_at DESC');
        res.json({ testimonials: rows });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const createTestimonial = async (req, res) => {
    const { name, message, rating, user_id } = req.body;
    if (!name || !message) {
        return res.status(400).json({ error: 'Nama dan pesan wajib diisi' });
    }

    try {
        const [result] = await req.app.locals.db.query(
            'INSERT INTO testimonials (user_id, name, message, rating) VALUES (?, ?, ?, ?)',
            [user_id || null, name, message, rating || 5]
        );
        const [rows] = await req.app.locals.db.query('SELECT * FROM testimonials WHERE id = ?', [result.insertId]);
        res.status(201).json({ message: 'Testimoni kamu berhasil dikirim!', testimonial: rows[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateTestimonial = async (req, res) => {
    const { name, message, rating } = req.body;
    try {
        const [rows] = await req.app.locals.db.query('SELECT * FROM testimonials WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Testimoni tidak ditemukan' });

        const t = rows[0];
        await req.app.locals.db.query(
            'UPDATE testimonials SET name = ?, message = ?, rating = ? WHERE id = ?',
            [name || t.name, message || t.message, rating || t.rating, req.params.id]
        );
        const [updated] = await req.app.locals.db.query('SELECT * FROM testimonials WHERE id = ?', [req.params.id]);
        res.json({ message: 'Testimoni berhasil diperbarui', testimonial: updated[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const deleteTestimonial = async (req, res) => {
    try {
        const [result] = await req.app.locals.db.query('DELETE FROM testimonials WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Testimoni tidak ditemukan' });
        res.json({ message: 'Testimoni berhasil dihapus' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    getAllTestimonials,
    createTestimonial,
    updateTestimonial,
    deleteTestimonial
};

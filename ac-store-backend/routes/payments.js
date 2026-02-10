const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const paymentsController = require('../controllers/paymentsController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads'));
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) return cb(null, true);
        cb(new Error('Only JPG and PNG files are allowed'));
    }
});

router.post('/', requireAuth, upload.single('payment_proof'), paymentsController.uploadPaymentProof);

router.post('/midtrans/create', requireAuth, paymentsController.createMidtransTransaction);

router.post('/midtrans/notification', paymentsController.handleMidtransNotification);

router.get('/midtrans/:order_id/status', requireAuth, paymentsController.getMidtransStatus);

router.get('/', requireAuth, paymentsController.getAllPayments);

router.patch('/:id/approve', requireAdmin, paymentsController.approvePayment);


router.patch('/:id/reject', requireAdmin, paymentsController.rejectPayment);

module.exports = router;

const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/ordersController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');

router.post('/', requireAuth, ordersController.createOrder);

router.get('/', requireAuth, ordersController.getAllOrders);

router.get('/:id', requireAuth, ordersController.getOrderById);

//hanya admin yang bisa lihat
router.patch('/:id/status', requireAdmin, ordersController.updateOrderStatus);

module.exports = router;

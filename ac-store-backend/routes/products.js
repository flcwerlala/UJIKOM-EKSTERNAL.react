const express = require('express');
const router = express.Router();
const productsController = require('../controllers/productsController');
const { requireAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', productsController.getAllProducts);

router.get('/:id', productsController.getProductById);

router.post('/', requireAdmin, upload.single('image'), productsController.createProduct);

router.put('/:id', requireAdmin, upload.single('image'), productsController.updateProduct);

router.delete('/:id', requireAdmin, productsController.deleteProduct);

module.exports = router;

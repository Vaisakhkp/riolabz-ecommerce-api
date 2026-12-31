const express = require('express');
const {
  createProduct,
  getProducts,
  getAdminProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require('../controllers/product.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
} = require('../validators/product.validator');

const router = express.Router();

router.get('/', validate(listProductsQuerySchema, 'query'), getProducts);
router.get(
  '/admin',
  protect,
  restrictTo('admin'),
  validate(listProductsQuerySchema, 'query'),
  getAdminProducts
);
router.get('/:id', getProductById);

router.post('/', protect, restrictTo('admin'), validate(createProductSchema), createProduct);
router.put('/:id', protect, restrictTo('admin'), validate(updateProductSchema), updateProduct);
router.delete('/:id', protect, restrictTo('admin'), deleteProduct);

module.exports = router;
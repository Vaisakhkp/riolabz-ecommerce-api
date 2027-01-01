const express = require('express');
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
} = require('../controllers/order.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const {
  createOrderSchema,
  updateOrderStatusSchema,
  listOrdersQuerySchema,
} = require('../validators/order.validator');

const router = express.Router();

router.use(protect);

router.post('/', restrictTo('customer'), validate(createOrderSchema), createOrder);
router.get(
  '/my-orders',
  restrictTo('customer'),
  validate(listOrdersQuerySchema, 'query'),
  getMyOrders
);

router.get('/', restrictTo('admin'), validate(listOrdersQuerySchema, 'query'), getAllOrders);
router.get('/:id', getOrderById);
router.patch(
  '/:id/status',
  restrictTo('admin'),
  validate(updateOrderStatusSchema),
  updateOrderStatus
);

module.exports = router;


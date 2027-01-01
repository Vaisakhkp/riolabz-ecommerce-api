const Joi = require('joi');
const { ORDER_STATUSES } = require('../models/Order');

const objectId = Joi.string().hex().length(24);

const createOrderSchema = Joi.object({
  items: Joi.array()
    .items(
      Joi.object({
        productId: objectId.required(),
        quantity: Joi.number().integer().min(1).required(),
      })
    )
    .min(1)
    .required(),
  shippingAddress: Joi.string().trim().max(500).allow('').optional(),
});

const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .valid(...ORDER_STATUSES)
    .required(),
});

const listOrdersQuerySchema = Joi.object({
  status: Joi.string()
    .valid(...ORDER_STATUSES)
    .optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

module.exports = {
  createOrderSchema,
  updateOrderStatusSchema,
  listOrdersQuerySchema,
};


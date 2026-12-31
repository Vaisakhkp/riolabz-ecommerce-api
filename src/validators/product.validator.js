const Joi = require('joi');

const objectId = Joi.string().hex().length(24);

const createProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required(),
  sku: Joi.string().trim().uppercase().min(2).max(50).required(),
  description: Joi.string().trim().min(5).max(2000).required(),
  price: Joi.number().min(0).required(),
  salePrice: Joi.number().min(0).allow(null).optional(),
  stock: Joi.number().integer().min(0).required(),
  category: objectId.required(),
  status: Joi.string().valid('active', 'inactive').optional(),
});

const updateProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).optional(),
  sku: Joi.string().trim().uppercase().min(2).max(50).optional(),
  description: Joi.string().trim().min(5).max(2000).optional(),
  price: Joi.number().min(0).optional(),
  salePrice: Joi.number().min(0).allow(null).optional(),
  stock: Joi.number().integer().min(0).optional(),
  category: objectId.optional(),
  status: Joi.string().valid('active', 'inactive').optional(),
}).min(1);

const listProductsQuerySchema = Joi.object({
  search: Joi.string().trim().max(100).optional(),
  category: objectId.optional(),
  minPrice: Joi.number().min(0).optional(),
  maxPrice: Joi.number().min(0).optional(),
  status: Joi.string().valid('active', 'inactive').optional(),
  sort: Joi.string()
    .valid('price', '-price', 'name', '-name', 'createdAt', '-createdAt')
    .optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
};
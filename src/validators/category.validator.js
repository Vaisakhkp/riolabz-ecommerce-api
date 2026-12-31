const Joi = require('joi');

const objectId = Joi.string().hex().length(24);

const createCategorySchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required(),
  description: Joi.string().trim().max(500).allow('').optional(),
  parent: objectId.allow(null).optional(),
  isActive: Joi.boolean().optional(),
});

const updateCategorySchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).optional(),
  description: Joi.string().trim().max(500).allow('').optional(),
  parent: objectId.allow(null).optional(),
  isActive: Joi.boolean().optional(),
}).min(1);

module.exports = { createCategorySchema, updateCategorySchema };
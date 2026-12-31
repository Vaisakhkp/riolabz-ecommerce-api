const Category = require('../models/Category');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const {
  buildCategoryTree,
  validateParentAssignment,
} = require('../services/category.service');

const createCategory = asyncHandler(async (req, res) => {
  const { name, description, parent = null, isActive } = req.body;

  await validateParentAssignment(null, parent);

  const category = await Category.create({
    name,
    description,
    parent,
    isActive,
  });

  res.status(201).json({
    success: true,
    data: category,
  });
});

const getCategories = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === 'true';
  }

  const categories = await Category.find(filter)
    .populate('parent', 'name')
    .sort({ name: 1 });

  res.status(200).json({
    success: true,
    count: categories.length,
    data: categories,
  });
});

const getCategoryTree = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === 'true';
  }

  const categories = await Category.find(filter).sort({ name: 1 }).lean();
  const tree = buildCategoryTree(categories);

  res.status(200).json({
    success: true,
    data: tree,
  });
});

const getCategoryById = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id).populate('parent', 'name');
  if (!category) {
    return next(new AppError('Category not found', 404));
  }

  res.status(200).json({
    success: true,
    data: category,
  });
});

const updateCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return next(new AppError('Category not found', 404));
  }

  if (req.body.parent !== undefined) {
    await validateParentAssignment(category._id, req.body.parent);
    category.parent = req.body.parent;
  }

  if (req.body.name !== undefined) category.name = req.body.name;
  if (req.body.description !== undefined) category.description = req.body.description;
  if (req.body.isActive !== undefined) category.isActive = req.body.isActive;

  await category.save();

  res.status(200).json({
    success: true,
    data: category,
  });
});

const deleteCategory = asyncHandler(async (req, res, next) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return next(new AppError('Category not found', 404));
  }

  const hasChildren = await Category.exists({ parent: category._id });
  if (hasChildren) {
    return next(new AppError('Cannot delete category that has subcategories', 400));
  }

  const hasProducts = await Product.exists({ category: category._id });
  if (hasProducts) {
    return next(new AppError('Cannot delete category that has assigned products', 400));
  }
  
  await category.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully',
  });
});

module.exports = {
  createCategory,
  getCategories,
  getCategoryTree,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
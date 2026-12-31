const Product = require('../models/Product');
const Category = require('../models/Category');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getDescendantCategoryIds } = require('../services/category.service');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORT_MAP = {
  price: { price: 1 },
  '-price': { price: -1 },
  name: { name: 1 },
  '-name': { name: -1 },
  createdAt: { createdAt: 1 },
  '-createdAt': { createdAt: -1 },
};

const queryProducts = async (query, isAdmin) => {
  const { search, category, minPrice, maxPrice, status, sort, page = 1, limit = 10 } = query;

  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw new AppError('minPrice cannot be greater than maxPrice', 400);
  }

  const filter = {};

  if (isAdmin) {
    if (status) filter.status = status;
  } else {
    filter.status = 'active';
  }

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { sku: regex }];
  }

  if (category) {
    const categoryIds = await getDescendantCategoryIds(category);
    filter.category = { $in: categoryIds };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  const sortOption = SORT_MAP[sort] || { createdAt: -1 };
  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name parent')
      .sort(sortOption)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return {
    products,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};

const createProduct = asyncHandler(async (req, res, next) => {
  const { price, salePrice, category } = req.body;

  if (salePrice !== undefined && salePrice !== null && salePrice > price) {
    return next(new AppError('Sale price cannot be greater than regular price', 400));
  }

  const categoryExists = await Category.exists({ _id: category });
  if (!categoryExists) {
    return next(new AppError('Category not found', 404));
  }

  const product = await Product.create(req.body);
  await product.populate('category', 'name parent');

  res.status(201).json({
    success: true,
    data: product,
  });
});

const getProducts = asyncHandler(async (req, res) => {
  const { products, pagination } = await queryProducts(req.query, false);

  res.status(200).json({
    success: true,
    pagination,
    data: products,
  });
});

const getAdminProducts = asyncHandler(async (req, res) => {
  const { products, pagination } = await queryProducts(req.query, true);

  res.status(200).json({
    success: true,
    pagination,
    data: products,
  });
});

const getProductById = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id).populate('category', 'name parent');
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  res.status(200).json({
    success: true,
    data: product,
  });
});

const updateProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  if (req.body.category) {
    const categoryExists = await Category.exists({ _id: req.body.category });
    if (!categoryExists) {
      return next(new AppError('Category not found', 404));
    }
  }

  const nextPrice = req.body.price !== undefined ? req.body.price : product.price;
  const nextSalePrice = req.body.salePrice !== undefined ? req.body.salePrice : product.salePrice;

  if (nextSalePrice !== null && nextSalePrice > nextPrice) {
    return next(new AppError('Sale price cannot be greater than regular price', 400));
  }

  Object.assign(product, req.body);
  await product.save();
  await product.populate('category', 'name parent');

  res.status(200).json({
    success: true,
    data: product,
  });
});

const deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
  });
});

module.exports = {
  createProduct,
  getProducts,
  getAdminProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
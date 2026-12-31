const mongoose = require('mongoose');
const Category = require('../models/Category');
const AppError = require('../utils/AppError');

const buildCategoryTree = (categories) => {
  const map = new Map();
  const roots = [];

  for (const cat of categories) {
    map.set(cat._id.toString(), { ...cat, children: [] });
  }

  for (const cat of categories) {
    const node = map.get(cat._id.toString());
    if (cat.parent) {
      const parentNode = map.get(cat.parent.toString());
      if (parentNode) {
        parentNode.children.push(node);
      } else {
        roots.push(node);
      }
    } else {
      roots.push(node);
    }
  }

  return roots;
};

const validateParentAssignment = async (categoryId, newParentId) => {
  if (!newParentId) return;

  if (categoryId && categoryId.toString() === newParentId.toString()) {
    throw new AppError('A category cannot be its own parent', 400);
  }

  const parentDoc = await Category.findById(newParentId).select('_id parent').lean();
  if (!parentDoc) {
    throw new AppError('Parent category not found', 404);
  }

  if (!categoryId) return;

  // Walk upward from the proposed parent; if we hit categoryId, it's a cycle
  const targetId = categoryId.toString();
  const visited = new Set([newParentId.toString()]);
  let currentParentId = parentDoc.parent ? parentDoc.parent.toString() : null;

  while (currentParentId) {
    if (currentParentId === targetId) {
      throw new AppError('Circular parent-child relationship is not allowed', 400);
    }
    if (visited.has(currentParentId)) {
      throw new AppError('Invalid category hierarchy detected', 400);
    }
    visited.add(currentParentId);

    const ancestor = await Category.findById(currentParentId).select('parent').lean();
    currentParentId = ancestor && ancestor.parent ? ancestor.parent.toString() : null;
  }
};

const getDescendantCategoryIds = async (categoryId) => {
  if (!mongoose.Types.ObjectId.isValid(categoryId)) {
    throw new AppError('Invalid category ID', 400);
  }

  const result = await Category.aggregate([
    { $match: { _id: new mongoose.Types.ObjectId(categoryId) } },
    {
      $graphLookup: {
        from: 'categories',
        startWith: '$_id',
        connectFromField: '_id',
        connectToField: 'parent',
        as: 'descendants',
      },
    },
    {
      $project: {
        allIds: { $concatArrays: [['$_id'], '$descendants._id'] },
      },
    },
  ]);

  if (result.length === 0) {
    return [];
  }

  return result[0].allIds;
};

module.exports = {
  buildCategoryTree,
  validateParentAssignment,
  getDescendantCategoryIds,
};
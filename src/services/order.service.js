const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

const ALLOWED_TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

const roundMoney = (value) => Math.round(value * 100) / 100;

const createOrderWithTransaction = async (userId, rawItems, shippingAddress = '') => {
  // Merge duplicate productIds in the same request so stock checks stay accurate
  const quantityMap = new Map();
  for (const item of rawItems) {
    const prev = quantityMap.get(item.productId) || 0;
    quantityMap.set(item.productId, prev + item.quantity);
  }

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const orderItems = [];
    let totalAmount = 0;

    for (const [productId, quantity] of quantityMap.entries()) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: productId,
          status: 'active',
          stock: { $gte: quantity },
        },
        { $inc: { stock: -quantity } },
        { new: true, session }
      );

      if (!updatedProduct) {
        const existing = await Product.findById(productId).session(session);
        if (!existing) {
          throw new AppError(`Product not found: ${productId}`, 404);
        }
        if (existing.status !== 'active') {
          throw new AppError(`Product '${existing.name}' is currently unavailable`, 400);
        }
        throw new AppError(
          `Insufficient stock for '${existing.name}' (available: ${existing.stock})`,
          400
        );
      }

      const unitPrice =
        updatedProduct.salePrice !== null && updatedProduct.salePrice !== undefined
          ? updatedProduct.salePrice
          : updatedProduct.price;

      const subtotal = roundMoney(unitPrice * quantity);
      totalAmount = roundMoney(totalAmount + subtotal);

      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        sku: updatedProduct.sku,
        unitPrice,
        quantity,
        subtotal,
      });
    }

    const [order] = await Order.create(
      [
        {
          user: userId,
          items: orderItems,
          totalAmount,
          shippingAddress,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    return order;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    session.endSession();
  }
};

const updateOrderStatusWithTransaction = async (orderId, nextStatus) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const order = await Order.findById(orderId).session(session);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.status === nextStatus) {
      throw new AppError(`Order is already ${nextStatus}`, 400);
    }

    const allowed = ALLOWED_TRANSITIONS[order.status] || [];
    if (!allowed.includes(nextStatus)) {
      throw new AppError(
        `Cannot change order status from '${order.status}' to '${nextStatus}'`,
        400
      );
    }

    if (nextStatus === 'Cancelled') {
      for (const item of order.items) {
        await Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity } },
          { session }
        );
      }
    }

    order.status = nextStatus;
    await order.save({ session });

    await session.commitTransaction();
    return order;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    session.endSession();
  }
};

module.exports = {
  createOrderWithTransaction,
  updateOrderStatusWithTransaction,
};


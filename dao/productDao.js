const mongoose = require('mongoose');
const Product = require('../models/Product');

// In-memory store fallback when MongoDB is offline
const memoryProducts = [];

const isDbConnected = () => mongoose.connection.readyState === 1;

const productDao = {
  create: async (productData) => {
    if (isDbConnected()) {
      const product = await Product.create(productData);
      return product;
    } else {
      const newProduct = {
        _id: 'prod_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        ...productData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      memoryProducts.push(newProduct);
      return newProduct;
    }
  },

  findById: async (id, userId) => {
    if (isDbConnected()) {
      return await Product.findOne({ _id: id, userId });
    } else {
      return memoryProducts.find((p) => String(p._id) === String(id) && String(p.userId) === String(userId)) || null;
    }
  },

  findAll: async ({ userId, search, timeframe, page = 1, limit = 20 }) => {
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

    if (isDbConnected()) {
      const query = { userId };

      // Search by title OR upcCode
      if (search && search.trim() !== '') {
        const regex = new RegExp(search.trim(), 'i');
        query.$or = [
          { title: regex },
          { upcCode: regex },
          { category: regex }
        ];
      }

      // Filter by expiry timeframe
      if (timeframe && timeframe !== 'all') {
        const now = new Date();
        if (timeframe === 'expired') {
          query.expiryDate = { $lt: now };
        } else {
          const maxDate = new Date(now);
          if (timeframe === '1month') {
            maxDate.setMonth(now.getMonth() + 1);
          } else if (timeframe === '3months') {
            maxDate.setMonth(now.getMonth() + 3);
          } else if (timeframe === '6months') {
            maxDate.setMonth(now.getMonth() + 6);
          }
          query.expiryDate = { $gte: now, $lte: maxDate };
        }
      }

      const skip = (pageNum - 1) * limitNum;

      const [products, total] = await Promise.all([
        Product.find(query).sort({ expiryDate: 1 }).skip(skip).limit(limitNum),
        Product.countDocuments(query)
      ]);

      return {
        products,
        total,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum) || 1
      };
    } else {
      // In-memory fallback filtering
      let items = memoryProducts.filter((p) => String(p.userId) === String(userId));

      if (search && search.trim() !== '') {
        const searchLower = search.trim().toLowerCase();
        items = items.filter(
          (p) =>
            (p.title && p.title.toLowerCase().includes(searchLower)) ||
            (p.upcCode && p.upcCode.toLowerCase().includes(searchLower)) ||
            (p.category && p.category.toLowerCase().includes(searchLower))
        );
      }

      if (timeframe && timeframe !== 'all') {
        const now = new Date();
        if (timeframe === 'expired') {
          items = items.filter((p) => new Date(p.expiryDate) < now);
        } else {
          const maxDate = new Date(now);
          if (timeframe === '1month') maxDate.setMonth(now.getMonth() + 1);
          if (timeframe === '3months') maxDate.setMonth(now.getMonth() + 3);
          if (timeframe === '6months') maxDate.setMonth(now.getMonth() + 6);
          items = items.filter((p) => {
            const exp = new Date(p.expiryDate);
            return exp >= now && exp <= maxDate;
          });
        }
      }

      // Sort by soonest expiring first
      items.sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));

      const total = items.length;
      const skip = (pageNum - 1) * limitNum;
      const paginatedItems = items.slice(skip, skip + limitNum);

      return {
        products: paginatedItems,
        total,
        page: pageNum,
        totalPages: Math.ceil(total / limitNum) || 1
      };
    }
  },

  update: async (id, userId, productData) => {
    if (isDbConnected()) {
      return await Product.findOneAndUpdate(
        { _id: id, userId },
        { ...productData, updatedAt: new Date() },
        { new: true, runValidators: true }
      );
    } else {
      const index = memoryProducts.findIndex(
        (p) => String(p._id) === String(id) && String(p.userId) === String(userId)
      );
      if (index === -1) return null;
      memoryProducts[index] = {
        ...memoryProducts[index],
        ...productData,
        updatedAt: new Date()
      };
      return memoryProducts[index];
    }
  },

  delete: async (id, userId) => {
    if (isDbConnected()) {
      return await Product.findOneAndDelete({ _id: id, userId });
    } else {
      const index = memoryProducts.findIndex(
        (p) => String(p._id) === String(id) && String(p.userId) === String(userId)
      );
      if (index === -1) return null;
      const deleted = memoryProducts.splice(index, 1);
      return deleted[0];
    }
  }
};

module.exports = productDao;

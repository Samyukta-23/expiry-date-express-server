const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.Mixed,
      required: [true, 'Product must belong to a user'],
      index: true
    },
    title: {
      type: String,
      required: [true, 'Please provide a product title'],
      trim: true
    },
    upcCode: {
      type: String,
      trim: true,
      default: ''
    },
    quantity: {
      type: Number,
      required: true,
      default: 1,
      min: [0, 'Quantity cannot be negative']
    },
    unit: {
      type: String,
      trim: true,
      default: 'pcs'
    },
    expiryDate: {
      type: Date,
      required: [true, 'Please provide an expiry date'],
      index: true
    },
    category: {
      type: String,
      trim: true,
      default: 'General'
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Compound indexes for optimal querying, sorting, and search performance
productSchema.index({ userId: 1, expiryDate: 1 });
productSchema.index({ userId: 1, upcCode: 1 });
productSchema.index({ title: 'text', notes: 'text' });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;

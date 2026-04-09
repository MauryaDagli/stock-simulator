const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  stock: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Stock',
    required: false // May be an option instead
  },
  option: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Option',
    required: false
  },
  type: {
    type: String,
    enum: ['buy', 'sell'],
    required: true
  },
  segment: {
    type: String,
    enum: ['Delivery', 'Intraday', 'Option'],
    default: 'Delivery'
  },
  status: {
    type: String,
    enum: ['Open', 'Closed', 'Resolved'],
    default: 'Resolved' // Delivery is resolved instantly usually, Intraday stays Open till squared off
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1']
  },
  priceAtTransaction: {
    type: Number,
    required: true,
    min: [0.01, 'Price must be greater than 0']
  },
  marginUsed: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);

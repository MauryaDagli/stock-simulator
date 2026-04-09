const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  underlyingStock: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Stock',
    required: true
  },
  strike: {
    type: Number,
    required: true
  },
  expiry: {
    type: Date,
    required: true
  },
  type: {
    type: String,
    enum: ['CE', 'PE'],
    required: true
  },
  currentPrice: {
    type: Number,
    required: true,
    min: [0.01, 'Price must be greater than 0']
  },
  historicalPrices: [
    {
      time: { type: Date },
      price: { type: Number }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('Option', optionSchema);

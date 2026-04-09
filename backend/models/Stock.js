const mongoose = require('mongoose');

const stockSchema = new mongoose.Schema({
  symbol: {
    type: String,
    required: [true, 'Stock symbol is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  name: {
    type: String,
    required: [true, 'Stock name is required'],
    trim: true
  },
  currentPrice: {
    type: Number,
    required: [true, 'Current price is required'],
    min: [0.01, 'Price must be greater than 0']
  },
  previousClose: { type: Number, default: 0 },
  dayHigh: { type: Number, default: 0 },
  dayLow: { type: Number, default: 0 },
  type: {
    type: String,
    enum: ['Stock', 'Index'],
    default: 'Stock'
  },
  historicalPrices: [
    {
      time: { type: Date },
      price: { type: Number }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('Stock', stockSchema);

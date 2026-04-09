const Stock = require('../models/Stock');

// @desc    Get all stocks
// @route   GET /api/stocks
// @access  Public
const getStocks = async (req, res) => {
  try {
    const stocks = await Stock.find();
    res.status(200).json(stocks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a new stock
// @route   POST /api/stocks
// @access  Private/Admin
const addStock = async (req, res) => {
  try {
    const { symbol, name, currentPrice } = req.body;

    if (!symbol || !name || !currentPrice) {
      return res.status(400).json({ message: 'Please add all fields' });
    }

    const stockExists = await Stock.findOne({ symbol });
    if (stockExists) {
      return res.status(400).json({ message: 'Stock already exists' });
    }

    const type = req.body.type || 'Stock';
    
    // Explicitly initialize the fields required for the live price engine
    const stock = await Stock.create({ 
      symbol, 
      name, 
      currentPrice,
      previousClose: currentPrice,
      dayHigh: currentPrice,
      dayLow: currentPrice,
      type,
      historicalPrices: [{ time: new Date(), price: currentPrice }]
    });
    
    res.status(201).json(stock);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Edit stock price
// @route   PUT /api/stocks/:id
// @access  Private/Admin
const editStock = async (req, res) => {
  try {
    const stock = await Stock.findById(req.params.id);

    if (!stock) {
      return res.status(404).json({ message: 'Stock not found' });
    }

    const updatedStock = await Stock.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.status(200).json(updatedStock);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete stock
// @route   DELETE /api/stocks/:id
// @access  Private/Admin
const deleteStock = async (req, res) => {
  try {
    const stock = await Stock.findById(req.params.id);

    if (!stock) {
      return res.status(404).json({ message: 'Stock not found' });
    }

    await stock.deleteOne();
    res.status(200).json({ id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get options for a specific stock
// @route   GET /api/stocks/:id/options
// @access  Public
const getStockOptions = async (req, res) => {
  try {
    const Option = require('../models/Option'); // lazy load to avoid refactoring top level
    const options = await Option.find({ underlyingStock: req.params.id }).sort('strike');
    res.status(200).json(options);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStocks,
  addStock,
  editStock,
  deleteStock,
  getStockOptions
};

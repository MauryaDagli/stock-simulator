const Transaction = require('../models/Transaction');

// @desc    Get user portfolio
// @route   GET /api/portfolio
// @access  Private
const getPortfolio = async (req, res) => {
  try {
    const userId = req.user.id;
    const transactions = await Transaction.find({ user: userId }).populate('stock', ['symbol', 'name', 'currentPrice']);

    const portfolio = {};

    transactions.forEach(t => {
      if (!t.stock || !t.stock._id) return; // Protect against deleted stocks
      
      const stockId = t.stock._id.toString();
      if (!portfolio[stockId]) {
        portfolio[stockId] = {
          stock: t.stock,
          quantity: 0,
          totalInvested: 0
        };
      }

      if (t.type === 'buy') {
        portfolio[stockId].quantity += t.quantity;
        portfolio[stockId].totalInvested += (t.priceAtTransaction * t.quantity);
      } else if (t.type === 'sell') {
        portfolio[stockId].quantity -= t.quantity;
        // Average cost basis reduction could be more complex, but simple subtraction of proportion
        const avgPrice = portfolio[stockId].totalInvested / (portfolio[stockId].quantity + t.quantity);
        portfolio[stockId].totalInvested -= (avgPrice * t.quantity);
      }
    });

    // Filter out stocks with 0 quantity
    const activePortfolio = Object.values(portfolio).filter(p => p.quantity > 0);

    res.status(200).json(activePortfolio);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user transaction history
// @route   GET /api/portfolio/transactions
// @access  Private
const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id })
      .populate('stock', ['symbol', 'name'])
      .sort({ createdAt: -1 });
    
    res.status(200).json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPortfolio,
  getTransactions
};

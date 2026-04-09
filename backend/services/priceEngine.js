const Stock = require('../models/Stock');
const Option = require('../models/Option');

let ioInstance;
let isUpdating = false;

const updatePrices = async () => {
  if (isUpdating) return;
  isUpdating = true;
  try {
    const stocks = await Stock.find({});
    if (!stocks || stocks.length === 0) return;

    const stockUpdates = [];
    const optionUpdates = [];

    for (let stock of stocks) {
      // Random walk between -0.4% and +0.4%
      const changePercent = (Math.random() * 0.8 - 0.4) / 100;
      let newPrice = stock.currentPrice * (1 + changePercent);
      newPrice = Math.max(0.5, Number(newPrice.toFixed(2)));

      stock.currentPrice = newPrice;
      if (newPrice > stock.dayHigh) stock.dayHigh = newPrice;
      if (stock.dayLow === 0 || newPrice < stock.dayLow) stock.dayLow = newPrice;

      stock.historicalPrices.push({ time: new Date(), price: newPrice });
      if (stock.historicalPrices.length > 100) stock.historicalPrices.shift();

      await stock.save();

      stockUpdates.push({
        _id: stock._id,
        symbol: stock.symbol,
        currentPrice: stock.currentPrice,
        dayHigh: stock.dayHigh,
        dayLow: stock.dayLow,
        previousClose: stock.previousClose,
        historyData: stock.historicalPrices.slice(-20)
      });

      // Update options for this stock
      const options = await Option.find({ underlyingStock: stock._id });
      for (let option of options) {
        const timeValue = Number((Math.random() * 9.5 + 0.5).toFixed(2));
        let optPrice = 0;
        
        if (option.type === 'CE') optPrice = Math.max(0, newPrice - option.strike) + timeValue;
        else optPrice = Math.max(0, option.strike - newPrice) + timeValue;

        option.currentPrice = Number(optPrice.toFixed(2));
        option.historicalPrices.push({ time: new Date(), price: option.currentPrice });
        if (option.historicalPrices.length > 100) option.historicalPrices.shift();

        await option.save();
        
        optionUpdates.push({
          _id: option._id,
          underlyingStock: stock.symbol,
          strike: option.strike,
          type: option.type,
          currentPrice: option.currentPrice
        });
      }
    }

    if (ioInstance) {
      ioInstance.emit('marketUpdate', {
        stocks: stockUpdates,
        options: optionUpdates
      });
    }
  } catch (error) {
    console.error('Price Engine Error:', error.message || error);
  } finally {
    isUpdating = false;
  }
};

const startSimulating = (io) => {
  ioInstance = io;
  console.log('Live Price simulation engine started (2s ticks)...');
  setInterval(updatePrices, 2000); // 2 seconds update
};

module.exports = { startSimulating };

require('dotenv').config();
const mongoose = require('mongoose');
const Stock = require('./models/Stock');
const Option = require('./models/Option');

const stocksData = [
  { symbol: 'NIFTY50', name: 'NIFTY 50 Index', currentPrice: 22000, type: 'Index' },
  { symbol: 'BANKNIFTY', name: 'Bank NIFTY Index', currentPrice: 46000, type: 'Index' },
  { symbol: 'RELIANCE', name: 'Reliance Industries', currentPrice: 2950, type: 'Stock' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', currentPrice: 1450, type: 'Stock' },
  { symbol: 'TCS', name: 'Tata Consultancy Services', currentPrice: 4100, type: 'Stock' },
  { symbol: 'INFY', name: 'Infosys', currentPrice: 1650, type: 'Stock' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank', currentPrice: 1050, type: 'Stock' },
  { symbol: 'SBI', name: 'State Bank of India', currentPrice: 750, type: 'Stock' },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel', currentPrice: 1150, type: 'Stock' },
  { symbol: 'ITC', name: 'ITC Ltd', currentPrice: 420, type: 'Stock' },
  { symbol: 'LT', name: 'Larsen & Toubro', currentPrice: 3500, type: 'Stock' },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance', currentPrice: 6600, type: 'Stock' },
  { symbol: 'AAPL', name: 'Apple Inc', currentPrice: 175, type: 'Stock' },
  { symbol: 'TSLA', name: 'Tesla Inc', currentPrice: 200, type: 'Stock' },
  { symbol: 'MSFT', name: 'Microsoft Corp', currentPrice: 410, type: 'Stock' }
];

const seedMarket = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for Market Seeding.');

    await Stock.deleteMany();
    await Option.deleteMany();

    const createdStocks = [];

    for (let data of stocksData) {
        const s = await Stock.create({
            symbol: data.symbol,
            name: data.name,
            currentPrice: data.currentPrice,
            previousClose: data.currentPrice,
            dayHigh: data.currentPrice,
            dayLow: data.currentPrice,
            type: data.type,
            historicalPrices: [{ time: new Date(), price: data.currentPrice }]
        });
        createdStocks.push(s);
        console.log(`Created ${s.symbol} at ${s.currentPrice}`);
    }

    // Create Options for NIFTY50
    const nifty = createdStocks.find(s => s.symbol === 'NIFTY50');
    if (nifty) {
        const strikes = [21800, 21900, 22000, 22100, 22200];
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 7); // 7 days from now

        for (let strike of strikes) {
            // CE
            await Option.create({
                underlyingStock: nifty._id,
                strike,
                expiry: expiryDate,
                type: 'CE',
                currentPrice: Math.max(10, 22000 - strike + Math.random() * 50),
                historicalPrices: []
            });
            // PE
            await Option.create({
                underlyingStock: nifty._id,
                strike,
                expiry: expiryDate,
                type: 'PE',
                currentPrice: Math.max(10, strike - 22000 + Math.random() * 50),
                historicalPrices: []
            });
        }
        console.log('Created Options for NIFTY50');
    }

    console.log('Market seeded successfully!');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedMarket();

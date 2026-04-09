const mongoose = require('mongoose');

const connectDB = async () => {
  console.log('🚀 Connecting to Local MongoDB...');
  try {
    const uri = 'mongodb://127.0.0.1:27017/stock-simulator';
    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`🔗 COMPASS CONNECTION URL: ${uri}`);
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;

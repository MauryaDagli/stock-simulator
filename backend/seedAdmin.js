require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for seeding admin.');

    const adminExists = await User.findOne({ email: 'admin@tradesim.com' });

    if (adminExists) {
      console.log('Admin already exists. Credentials: admin@tradesim.com / admin123');
      process.exit();
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    await User.create({
      username: 'admin',
      email: 'admin@tradesim.com',
      password: hashedPassword,
      role: 'admin',
      balance: 1000000 // 1M for admin
    });

    console.log('Admin user created! Credentials: \nEmail: admin@tradesim.com \nPassword: admin123');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedAdmin();

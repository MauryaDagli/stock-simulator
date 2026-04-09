const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const connectDB = require('./config/db');

const seedData = async () => {
  await connectDB();
  
  console.log('Seeding data...');

  try {
    // Clear existing users to start fresh
    await User.deleteMany();

    // Hash passwords
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const clientPassword = await bcrypt.hash('client123', salt);

    // Create Admin
    const adminUser = new User({
      username: 'admin',
      email: 'admin@test.com',
      password: adminPassword,
      role: 'admin',
      balance: 1000000 // 1 Million for admin
    });

    // Create Client
    const clientUser = new User({
      username: 'client',
      email: 'client@test.com',
      password: clientPassword,
      role: 'user',
      balance: 100000
    });

    await adminUser.save();
    await clientUser.save();

    console.log('Admin and Client created successfully!');
    console.log('Admin details -> Email: admin@test.com, Password: admin123');
    console.log('Client details -> Email: client@test.com, Password: client123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();

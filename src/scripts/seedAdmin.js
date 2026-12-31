require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const seedAdmin = async () => {
  await connectDB();

  const email = process.env.ADMIN_EMAIL;
  const existing = await User.findOne({ email });

  if (existing) {
    console.log(`Admin already exists: ${email}`);
  } else {
    await User.create({
      name: process.env.ADMIN_NAME || 'Admin User',
      email,
      password: process.env.ADMIN_PASSWORD,
      role: 'admin',
      isActive: true,
    });
    console.log(`Admin created: ${email}`);
  }

  await mongoose.connection.close();
  process.exit(0);
};

seedAdmin().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
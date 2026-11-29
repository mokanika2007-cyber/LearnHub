require('dotenv').config();

const connectDB = require('./config/db');
const mongoose = require('mongoose');
const User = require('./models/User');

async function createAdmin() {
  try {
    await connectDB();

    const email = 'admin@learnhub.com';
    const existing = await User.findOne({ email });

    if (existing) {
      console.log('Admin already exists!');
      return;
    }

    await User.create({
      name: 'LearnHub Admin',
      email,
      password: 'password123',
      role: 'admin'
    });

    console.log('Admin created successfully!');
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
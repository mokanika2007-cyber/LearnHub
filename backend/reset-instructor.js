
require('dotenv').config();

const connectDB = require('./config/db');
const mongoose = require('mongoose');
const User = require('./models/User');

async function resetInstructor() {
  try {
    await connectDB();

    const user = await User.findOne({
      email: 'instructor1@gmail.com'
    });

    if (!user) {
      console.log('Instructor account not found!');
      return;
    }

    user.password = 'LearnHub@12345';
    await user.save();

    console.log('Instructor password reset successfully!');
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
}

resetInstructor();

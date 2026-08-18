const mongoose = require('mongoose');

// Suppress unhandled connection error events so process doesn't crash when MongoDB is offline
mongoose.connection.on('error', (err) => {
  // Safely caught - in-memory fallback mode will handle auth requests
});

const connectDB = async () => {
  try {
    const connStr = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/expiry_manager';
    await mongoose.connect(connStr, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('MongoDB Connected successfully');
  } catch (error) {
    console.warn(`MongoDB connection skipped (${error.message}). Running with in-memory fallback mode.`);
  }
};

module.exports = connectDB;

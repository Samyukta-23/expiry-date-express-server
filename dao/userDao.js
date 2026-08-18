const mongoose = require('mongoose');
const User = require('../models/User');

const memoryUsers = [];
const isDbConnected = () => mongoose.connection.readyState === 1;

const userDao = {
  findByEmail: async (email) => {
    const normalizedEmail = email.toLowerCase().trim();
    if (isDbConnected()) {
      return await User.findOne({ email: normalizedEmail });
    } else {
      return memoryUsers.find((u) => u.email === normalizedEmail) || null;
    }
  },

  findById: async (id) => {
    if (isDbConnected()) {
      return await User.findById(id).select('-password');
    } else {
      const user = memoryUsers.find((u) => String(u._id) === String(id));
      if (!user) return null;
      const { password, ...userWithoutPass } = user;
      return userWithoutPass;
    }
  },

  create: async (userData) => {
    if (isDbConnected()) {
      return await User.create(userData);
    } else {
      const newUser = {
        _id: new mongoose.Types.ObjectId().toString(),
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      memoryUsers.push(newUser);
      return newUser;
    }
  }
};

module.exports = userDao;

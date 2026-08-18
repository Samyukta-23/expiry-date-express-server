const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// In-memory fallback store for development when MongoDB connection is inactive
const memoryUsers = [];

/**
 * Helper to check if Mongoose/MongoDB is connected
 */
const isDbConnected = () => mongoose.connection.readyState === 1;

/**
 * @desc    Register a new user
 * @route   POST /auth/register
 * @access  Public
 */
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (isDbConnected()) {
      // MongoDB storage
      const userExists = await User.findOne({ email: normalizedEmail });
      if (userExists) {
        return res.status(400).json({
          success: false,
          message: 'User already exists with this email'
        });
      }

      const user = await User.create({
        name,
        email: normalizedEmail,
        password // pre-save hook in User schema hashes password
      });

      return res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          token: generateToken(user._id)
        }
      });
    } else {
      // In-memory fallback mode
      const existingUser = memoryUsers.find((u) => u.email === normalizedEmail);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User already exists with this email'
        });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      const userId = new mongoose.Types.ObjectId().toString();

      const newUser = {
        _id: userId,
        name,
        email: normalizedEmail,
        password: hashedPassword,
        createdAt: new Date()
      };

      memoryUsers.push(newUser);

      return res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          _id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          token: generateToken(newUser._id)
        }
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user & get token (Login)
 * @route   POST /auth/login
 * @access  Public
 */
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (isDbConnected()) {
      // MongoDB storage
      const user = await User.findOne({ email: normalizedEmail });
      if (user && (await user.matchPassword(password))) {
        return res.status(200).json({
          success: true,
          message: 'User logged in successfully',
          data: {
            _id: user._id,
            name: user.name,
            email: user.email,
            token: generateToken(user._id)
          }
        });
      } else {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }
    } else {
      // In-memory fallback mode
      const user = memoryUsers.find((u) => u.email === normalizedEmail);
      if (user && (await bcrypt.compare(password, user.password))) {
        return res.status(200).json({
          success: true,
          message: 'User logged in successfully',
          data: {
            _id: user._id,
            name: user.name,
            email: user.email,
            token: generateToken(user._id)
          }
        });
      } else {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser
};

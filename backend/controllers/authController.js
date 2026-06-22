import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { readMockUsers, saveMockUsers } from '../config/mockUserStore.js';

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallbacksecretkey', {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
export const signupUser = async (req, res) => {
  const username = req.body.username?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;

  try {
    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Mock Mode Handler
    if (process.env.MOCK_MODE === 'true') {
      const mockUsers = readMockUsers();
      const userExists = mockUsers.find((u) => u.email.toLowerCase() === email);
      if (userExists) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }

      // In mock mode, keep it simple, store plaintext for easy debug/local testing
      const newUser = {
        _id: 'mock_u_' + Math.random().toString(36).substring(2, 9),
        username,
        email,
        password,
        notifications: [],
        createdAt: new Date().toISOString(),
      };

      mockUsers.push(newUser);
      saveMockUsers(mockUsers);

      return res.status(201).json({
        _id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        token: generateToken(newUser._id),
      });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        username: user.username,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  const loginInput = req.body.email?.trim();
  const password = req.body.password;
  const normalizedEmail = loginInput?.toLowerCase();
  const normalizedUsername = loginInput?.trim().toLowerCase();

  try {
    // Validation
    if (!loginInput || !password) {
      return res.status(400).json({ message: 'Email/username and password are required' });
    }

    // Mock Mode Handler
    if (process.env.MOCK_MODE === 'true') {
      const mockUsers = readMockUsers();
      const user = mockUsers.find(
        (u) =>
          u.email.toLowerCase() === normalizedEmail ||
          u.username.toLowerCase() === normalizedUsername
      );

      if (user && user.password === password) {
        return res.json({
          _id: user._id,
          username: user.username,
          email: user.email,
          token: generateToken(user._id),
        });
      } else {
        return res.status(401).json({ message: 'Invalid email/username or password' });
      }
    }

    // Check for user email or username
    const user = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { username: normalizedUsername },
      ],
    });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id,
        username: user.username,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email/username or password' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

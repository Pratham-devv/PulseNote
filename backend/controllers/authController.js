const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Post = require('../models/Post');

const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return jwt.sign({ id: userId }, secret, { expiresIn: '7d' });
};

const formatUser = (user) => ({
  id: user._id.toString(),
  username: user.username,
  email: user.email,
  createdAt: user.createdAt,
});

const getUserStats = async (userId) => {
  const userPosts = await Post.find({ authorId: userId }).select('likes comments').lean();
  const postsCount = userPosts.length;
  let likesReceived = 0;
  let commentsReceived = 0;

  for (const post of userPosts) {
    likesReceived += Array.isArray(post.likes) ? post.likes.length : 0;
    commentsReceived += Array.isArray(post.comments) ? post.comments.length : 0;
  }

  return { postsCount, likesReceived, commentsReceived };
};

/**
 * POST /api/auth/signup
 */
const signup = async (req, res) => {
  try {
    const body = req.body || {};
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email, and password are required.' });
    }
    if (username.length < 2) {
      return res.status(400).json({ message: 'Username must be at least 2 characters.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return res.status(409).json({ message: 'This username is already taken.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    const token = generateToken(user._id.toString());

    return res.status(201).json({
      token,
      user: formatUser(user),
    });
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || 'field';
      return res.status(409).json({ message: `This ${field} is already in use.` });
    }
    if (err.name === 'ValidationError') {
      const firstError = Object.values(err.errors)[0]?.message || 'Invalid input.';
      return res.status(400).json({ message: firstError });
    }
    console.error('Signup error:', err);
    return res.status(500).json({ message: 'Failed to create account.' });
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res) => {
  try {
    const body = req.body || {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user._id.toString());

    return res.status(200).json({
      token,
      user: formatUser(user),
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Failed to log in.' });
  }
};

/**
 * GET /api/auth/me (protected)
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('_id username email createdAt');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    const stats = await getUserStats(user._id);

    return res.status(200).json({
      user: formatUser(user),
      stats,
    });
  } catch (err) {
    console.error('Get me error:', err);
    return res.status(500).json({ message: 'Failed to load profile.' });
  }
};

/**
 * PATCH /api/auth/profile (protected)
 * Updates the authenticated user's username and keeps their posts in sync.
 */
const updateProfile = async (req, res) => {
  try {
    const body = req.body || {};
    const username = typeof body.username === 'string' ? body.username.trim() : '';

    if (!username || username.length < 2) {
      return res.status(400).json({ message: 'Username must be at least 2 characters.' });
    }
    if (username.length > 30) {
      return res.status(400).json({ message: 'Username cannot exceed 30 characters.' });
    }

    const existing = await User.findOne({
      username,
      _id: { $ne: req.user._id },
    });
    if (existing) {
      return res.status(409).json({ message: 'This username is already taken.' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { username } },
      { new: true, runValidators: true, select: '_id username email createdAt' }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Keep denormalized author username consistent across the `posts` collection
    await Post.updateMany({ authorId: req.user._id }, { $set: { username } });

    const stats = await getUserStats(req.user._id);

    return res.status(200).json({
      message: 'Profile updated successfully.',
      user: formatUser(updatedUser),
      stats,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'This username is already taken.' });
    }
    console.error('Update profile error:', err);
    return res.status(500).json({ message: 'Failed to update profile.' });
  }
};

/**
 * PATCH /api/auth/change-password (protected)
 * Strictly requires verifying the current (old) password before setting a new one.
 */
const changePassword = async (req, res) => {
  try {
    const body = req.body || {};
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: 'Both your current password and a new password are required.',
      });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }
    if (newPassword === currentPassword) {
      return res.status(400).json({
        message: 'New password must be different from your current password.',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isOldPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isOldPasswordValid) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    return res.status(200).json({ message: 'Password changed successfully.' });
  } catch (err) {
    console.error('Change password error:', err);
    return res.status(500).json({ message: 'Failed to change password.' });
  }
};

module.exports = { signup, login, getMe, updateProfile, changePassword };

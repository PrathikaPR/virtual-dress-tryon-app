import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();

// Signup Route
router.post('/signup', async (req, res) => {
  const { fullName, email, password } = req.body;

  if (!fullName || !email || !password) {
    return res.status(400).json({ msg: 'Full name, email and password are required' });
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ msg: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword
    });
    await newUser.save();

    console.log(`[Signup] New user registered: ${normalizedEmail} (${fullName.trim()})`);
    res.json({ msg: 'User registered successfully' });

  } catch (err) {
    console.error('[Signup] Error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Login Route
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ msg: 'Email and password are required' });
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      console.log(`[Login] No user found for: ${normalizedEmail}`);
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    console.log(`[Login] User found: ${normalizedEmail}`);

    const isMatch = await bcrypt.compare(password, user.password);
    console.log(`[Login] Password match: ${isMatch}`);

    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    if (!process.env.JWT_SECRET) {
      console.error('[Login] JWT_SECRET is not defined in .env!');
      return res.status(500).json({ msg: 'Server configuration error' });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    console.log(`[Login] Login successful for: ${normalizedEmail}`);
    // Return fullName so frontend can display it
    res.json({ msg: 'Login successful', token, fullName: user.fullName });

  } catch (err) {
    console.error('[Login] Error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

export default router;
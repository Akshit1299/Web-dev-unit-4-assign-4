const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const db = require('../db');
const appEvents = require('../events');
const { verifyToken } = require('../middleware/auth');

router.post('/signup', async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const data = db.read();

    if (data.users.some((u) => u.email === email)) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    // role is always "user" here, so nobody can sign up as admin
    const user = { _id: db.newId(), username, email, password: hashed, role: 'user' };
    data.users.push(user);
    db.save(data);

    appEvents.emit('userRegistered', user);
    res.status(201).json({ message: 'User registered', id: user._id, username, email });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = db.read().users.find((u) => u.email === email);
    const match = user && (await bcrypt.compare(password, user.password));
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.cookie('token', token, { httpOnly: true, sameSite: 'strict', maxAge: 60 * 60 * 1000 });
    appEvents.emit('userLoggedIn', user);
    res.json({ message: 'Login successful', token });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out' });
});

// protected route
router.get('/profile', verifyToken, (req, res) => {
  const { id, username, role } = req.user;
  res.json({ id, username, role });
});

module.exports = router;

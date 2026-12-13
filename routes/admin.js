const router = require('express').Router();

const db = require('../db');
const { verifyToken, allowRole } = require('../middleware/auth');

// only admin can see the list of users
router.get('/users', verifyToken, allowRole('admin'), (req, res) => {
  const users = db.read().users.map(({ password, ...user }) => user);
  res.json(users);
});

module.exports = router;

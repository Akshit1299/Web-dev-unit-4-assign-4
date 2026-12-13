const jwt = require('jsonwebtoken');

// token can come from the Authorization header or from the cookie
function getToken(req) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return header.split(' ')[1];
  }

  const cookies = req.headers.cookie || '';
  const found = cookies.split('; ').find((c) => c.startsWith('token='));
  return found ? found.split('=')[1] : null;
}

function verifyToken(req, res, next) {
  const token = getToken(req);
  if (!token) {
    return res.status(403).json({ message: 'No token provided' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function allowRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
  };
}

module.exports = { verifyToken, allowRole };

const jwt = require('jsonwebtoken');
const authenticate = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access token required' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'educonnect_secret');
    next();
  } catch { return res.status(403).json({ error: 'Invalid or expired token' }); }
};
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return res.status(403).json({ error: 'Insufficient permissions' });
  next();
};
module.exports = { authenticate, authorize };

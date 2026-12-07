const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  try {
    const h = req.headers.authorization || '';
    if (!h.startsWith('Bearer ')) return res.status(401).json({ message: 'Please log in first' });
    const { id } = jwt.verify(h.split(' ')[1], process.env.JWT_SECRET);
    const user = await User.findById(id).select('-password');
    if (!user) return res.status(401).json({ message: 'User no longer exists' });
    req.user = user;
    next();
  } catch { res.status(401).json({ message: 'Session expired. Please log in again' }); }
};

exports.role = (r) => (req, res, next) =>
  req.user.role === r ? next() : res.status(403).json({ message: `Only ${r}s can do this` });

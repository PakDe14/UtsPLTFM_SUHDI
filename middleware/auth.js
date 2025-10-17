const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'superrahasia';

exports.protect = (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Akses ditolak, token tidak ada!' });
    }

    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    req.user = decoded; // simpan info user ke request
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token tidak valid atau kadaluarsa!' });
  }
};

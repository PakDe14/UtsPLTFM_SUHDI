const { PrismaClient } = require('../generated/prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'super-rahasia';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '1d';

// =====================
// 🔑 Generate Token
// =====================
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );
}

// =====================
// REGISTER
// =====================
exports.register = async (req, res) => {
  try {
    const { email, username, phone, password, gender, dob, address, role } = req.body;

    const exist = await prisma.users.findUnique({ where: { email } });
    if (exist) return res.status(400).json({ message: 'Email sudah terdaftar!' });

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.users.create({
      data: {
        email,
        username,
        phone,
        password: hashed,
        gender,
        dob: new Date(dob),
        address,
        role: role || 'USER',
      },
    });

    const token = generateToken(user);

    res.status(201).json({
      message: 'Registrasi berhasil!',
      token,
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error('❌ Error saat registrasi:', error.message);
    res.status(500).json({ message: error.message });
  }
};

// =====================
// LOGIN
// =====================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.users.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ message: 'Email tidak ditemukan' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Password salah!' });

    const token = generateToken(user);

    res.json({
      message: 'Login berhasil!',
      token,
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error('❌ Error saat login:', error.message);
    res.status(500).json({ message: error.message });
  }
};

// =====================
// PROTECT (Middleware JWT Authorization)
// =====================
exports.protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    // ✅ Pastikan header ada
    if (!header) {
      return res.status(401).json({ message: 'Token tidak ditemukan di header Authorization' });
    }

    // ✅ Pastikan formatnya benar
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Format token salah. Gunakan: Bearer <token>' });
    }

    // ✅ Ambil token
    const token = header.split(' ')[1];
    console.log('🔐 Token diterima:', token);

    // ✅ Verifikasi token
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log('✅ Token valid:', decoded);

    // ✅ Simpan user info ke request
    req.user = decoded;
    next();
  } catch (error) {
    console.error('❌ JWT Error:', error.message);

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token kadaluarsa, silakan login ulang' });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Token tidak valid' });
    }

    res.status(401).json({ message: 'Autentikasi gagal', error: error.message });
  }
};

// =====================
// ROLE-BASED ACCESS
// =====================
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Akses ditolak (tidak punya izin)' });
    }
    next();
  };
};

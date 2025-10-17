// =======================
// Import library utama
// =======================
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const app = express();
const port = 3000;

// =======================
// Middleware global
// =======================
app.use(cors());
app.use(express.json()); // Supaya bisa baca body JSON dari request

// =======================
// Import semua routes
// =======================
const bookRouter = require('./routes/books');
const usersRouter = require('./routes/users.routes');
const buyersRouter = require('./routes/buyers.routes');
const productsRouter = require('./routes/products.routes');
const vouchersRouter = require('./routes/vouchers.routes');
const ordersRouter = require('./routes/orders.routes');
const detailOrdersRouter = require('./routes/detailOrders.routes');
const ratingsRouter = require('./routes/ratings.routes');
const authRouter = require('./routes/auth.routes'); // 🔥 Tambahan untuk login/register

// =======================
// Import middleware Authentication & Authorization
// =======================
const { protect, authorize } = require('./Controllers/auth.controller'); // 🔥 Tambahan

// =======================
// Pasang router ke endpoint
// =======================

// 🔓 Public (tidak butuh login)
app.use('/auth', authRouter); // Register & Login
app.use('/books', bookRouter); // Contoh route publik

// 🔐 Proteksi endpoint penting (harus login dan role tertentu)
app.use('/users', protect, authorize('ADMIN'), usersRouter);               // hanya ADMIN
app.use('/buyers', protect, authorize('ADMIN', 'USER'), buyersRouter);     // ADMIN & USER
app.use('/products', protect, authorize('ADMIN', 'USER'), productsRouter); // ADMIN & USER
app.use('/vouchers', protect, authorize('ADMIN'), vouchersRouter);         // hanya ADMIN
app.use('/orders', protect, authorize('ADMIN', 'USER'), ordersRouter);     // ADMIN & USER
app.use('/detailOrders', protect, authorize('ADMIN', 'USER'), detailOrdersRouter);
app.use('/ratings', protect, authorize('ADMIN', 'USER'), ratingsRouter);

// =======================
// Route default (tes server)
// =======================
app.get('/', (req, res) => {
  res.send('✅ Server ZuhdiJS berjalan dengan baik, lengkap dengan Authentication & Authorization!');
});

// =======================
// Middleware error handler global
// =======================
app.use((err, req, res, next) => {
  console.error('❌ Terjadi error:', err.message);
  res.status(500).json({ error: 'Terjadi kesalahan pada server', message: err.message });
});

// =======================
// Jalankan server
// =======================
app.listen(port, () => {
  console.log(`🚀 Server ZuhdiJS berjalan di http://localhost:${port}`);
});

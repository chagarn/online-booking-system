
const express = require('express');
const cors = require('cors');

const app = express();

// Routes
const authRoutes = require('./routes/authRoutes');
const adminDashboardRoutes = require('./routes/adminDashboardRoutes');
const adminUserRoutes = require('./routes/adminUserRoutes');
const roomTypeRoutes = require('./routes/roomTypeRoutes');
const adminRoomRoutes = require('./routes/adminRoomRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const adminBookingRoutes = require('./routes/adminBookingRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const roomRoutes = require('./routes/roomRoutes');

// Middleware
const authenticateToken = require('./middleware/authMiddleware');

// Global Middleware
app.use(cors());
app.use(express.json());

// Main Routes
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/payments', paymentRoutes);

// Admin Routes
app.use('/api/admin/bookings', adminBookingRoutes);
app.use('/api/admin/rooms', adminRoomRoutes);
app.use('/api/admin/room-types', roomTypeRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);

// Health Check
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Online Booking API is running'
    });
});

// Get Authenticated User Profile
app.get('/api/auth/profile', authenticateToken, (req, res) => {
    res.json({
        success: true,
        message: 'You are authenticated',
        user: req.user
    });
});

module.exports = app;

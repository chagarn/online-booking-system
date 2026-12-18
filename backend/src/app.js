const adminDashboardRoutes = require('./routes/adminDashboardRoutes');
const adminUserRoutes = require('./routes/adminUserRoutes');
const roomTypeRoutes = require('./routes/roomTypeRoutes');
const adminRoomRoutes = require('./routes/adminRoomRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const adminBookingRoutes =require('./routes/adminBookingRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const roomRoutes = require('./routes/roomRoutes');
const express = require('express');
const cors = require('cors');

const pool = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const authenticateToken = require('./middleware/authMiddleware');

const app = express();
const authorizeRoles = require('./middleware/roleMiddleware');

// Middleware
app.use(cors());
app.use(express.json());
// Booking Routes
app.use('/api/bookings', bookingRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/admin/bookings', adminBookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin/rooms', adminRoomRoutes);
app.use('/api/admin/room-types', roomTypeRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);
// หน้าแรก
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Online Booking API is running'
    });
});

// ทดสอบ Database
app.get('/api/db-test', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT current_database() AS database_name'
        );

        res.json({
            success: true,
            message: 'Database connected successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Database Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Database connection failed'
        });
    }
});

// Authentication Routes
app.use('/api/auth', authRoutes);

// ทดสอบ Protected API
app.get('/api/auth/profile', authenticateToken, (req, res) => {
    res.json({
        success: true,
        message: 'You are authenticated',
        user: req.user
    });
});

// =====================================
// RBAC TEST ROUTES
// =====================================

// เฉพาะ Admin
app.get(
    '/api/admin/dashboard',
    authenticateToken,
    authorizeRoles('admin'),
    (req, res) => {
        res.json({
            success: true,
            message: 'Welcome to Admin Dashboard',
            user: req.user
        });
    }
);

// เฉพาะ Customer
app.get(
    '/api/customer/dashboard',
    authenticateToken,
    authorizeRoles('customer'),
    (req, res) => {
        res.json({
            success: true,
            message: 'Welcome to Customer Dashboard',
            user: req.user
        });
    }
);

// Admin และ Customer
app.get(
    '/api/dashboard',
    authenticateToken,
    authorizeRoles('admin', 'customer'),
    (req, res) => {
        res.json({
            success: true,
            message: 'Welcome to Dashboard',
            user: req.user
        });
    }
);

module.exports = app;

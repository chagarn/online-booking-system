
const express = require('express');
const router = express.Router();

const {
    getDashboardStats,
    getRecentBookings,
    getBookingStatsLast7Days
} = require('../controllers/adminDashboardController');

const authenticateToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

// GET Dashboard Statistics (Admin only)
router.get(
    '/stats',
    authenticateToken,
    authorizeRoles('admin'),
    getDashboardStats
);

// GET Recent Bookings (Admin only)
router.get(
    '/recent-bookings',
    authenticateToken,
    authorizeRoles('admin'),
    getRecentBookings
);

// GET Booking Statistics Last 7 Days (Admin only)
router.get(
    '/booking-trends',
    authenticateToken,
    authorizeRoles('admin'),
    getBookingStatsLast7Days
);

module.exports = router;

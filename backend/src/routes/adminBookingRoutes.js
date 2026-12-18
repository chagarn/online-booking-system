
const express = require('express');
const router = express.Router();

const {
    getAllBookings,
    updateBookingStatus
} = require('../controllers/adminBookingController');

const authenticateToken =
    require('../middleware/authMiddleware');

const authorizeRoles =
    require('../middleware/roleMiddleware');

// Admin ดูรายการจองทั้งหมด
router.get(
    '/',
    authenticateToken,
    authorizeRoles('admin'),
    getAllBookings
);

// Admin เปลี่ยนสถานะ Booking
router.patch(
    '/:id/status',
    authenticateToken,
    authorizeRoles('admin'),
    updateBookingStatus
);

module.exports = router;

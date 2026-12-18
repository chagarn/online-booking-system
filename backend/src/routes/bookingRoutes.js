
const express = require('express');
const router = express.Router();

const {
    createBooking,
    getMyBookings,
    getMyBookingById,
    cancelBooking
} = require('../controllers/bookingController');

const authenticateToken =
    require('../middleware/authMiddleware');

const authorizeRoles =
    require('../middleware/roleMiddleware');

// Customer สร้าง Booking
router.post(
    '/',
    authenticateToken,
    authorizeRoles('customer'),
    createBooking
);

// Customer ดู Booking ทั้งหมดของตัวเอง
router.get(
    '/my',
    authenticateToken,
    authorizeRoles('customer'),
    getMyBookings
);

router.patch(
    '/:id/cancel',
    authenticateToken,
    authorizeRoles('customer'),
    cancelBooking
);

// Customer ดูรายละเอียด Booking ของตัวเอง
router.get(
    '/:id',
    authenticateToken,
    authorizeRoles('customer'),
    getMyBookingById
);

module.exports = router;

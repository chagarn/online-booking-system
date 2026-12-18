
const express = require('express');
const router = express.Router();

const {
    createRoom,
    updateRoomStatus
} = require('../controllers/adminRoomController');

const authenticateToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

// Admin เพิ่มห้องพัก
router.post(
    '/',
    authenticateToken,
    authorizeRoles('admin'),
    createRoom
);

// Admin เปลี่ยนสถานะห้องพัก
router.patch(
    '/:id/status',
    authenticateToken,
    authorizeRoles('admin'),
    updateRoomStatus
);

module.exports = router;

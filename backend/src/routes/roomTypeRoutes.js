
const express = require('express');
const router = express.Router();

const {
    getAllRoomTypes,
    createRoomType,
    updateRoomType,
    deleteRoomType
} = require('../controllers/roomTypeController');

const authenticateToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

// ดูประเภทห้องพักทั้งหมด
router.get(
    '/',
    authenticateToken,
    authorizeRoles('admin'),
    getAllRoomTypes
);

// เพิ่มประเภทห้องพัก
router.post(
    '/',
    authenticateToken,
    authorizeRoles('admin'),
    createRoomType
);

// แก้ไขประเภทห้องพัก
router.put(
    '/:id',
    authenticateToken,
    authorizeRoles('admin'),
    updateRoomType
);

// ลบประเภทห้องพัก
router.delete(
    '/:id',
    authenticateToken,
    authorizeRoles('admin'),
    deleteRoomType
);

module.exports = router;

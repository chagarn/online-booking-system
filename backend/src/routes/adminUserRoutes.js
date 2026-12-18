
const express = require('express');
const router = express.Router();

const {
    getAllUsers,
    getUserById,
    updateUserRole
} = require('../controllers/adminUserController');

const authenticateToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

// ดูรายชื่อผู้ใช้ทั้งหมด
router.get(
    '/',
    authenticateToken,
    authorizeRoles('admin'),
    getAllUsers
);

// เปลี่ยน Role ของผู้ใช้
router.patch(
    '/:id/role',
    authenticateToken,
    authorizeRoles('admin'),
    updateUserRole
);

// ดูรายละเอียดผู้ใช้ตาม ID
router.get(
    '/:id',
    authenticateToken,
    authorizeRoles('admin'),
    getUserById
);

module.exports = router;

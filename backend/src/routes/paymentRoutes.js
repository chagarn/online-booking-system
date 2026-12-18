const express = require('express');
const router = express.Router();

const {
    createPayment,
    getMyPayments
} = require('../controllers/paymentController');

const authenticateToken = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

// ดูประวัติการชำระเงิน
router.get('/my', authenticateToken, authorizeRoles('customer'), getMyPayments);

// สร้าง Payment
router.post('/', authenticateToken, authorizeRoles('customer'), createPayment);

module.exports = router;
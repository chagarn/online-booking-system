
const express = require('express');

const router = express.Router();

const {
    register,
    login
} = require('../controllers/authController');

// สมัครสมาชิก
router.post('/register', register);

// เข้าสู่ระบบ
router.post('/login', login);

module.exports = router;

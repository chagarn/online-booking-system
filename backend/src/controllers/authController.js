
const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// =====================================
// REGISTER
// =====================================

const register = async (req, res) => {
    try {
        const {
            full_name,
            email,
            password
        } = req.body || {};

        // ตรวจสอบชนิดข้อมูล
        if (
            typeof full_name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid input data'
            });
        }

        // ตรวจสอบข้อมูลที่จำเป็น
        if (!full_name.trim() || !email.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const normalizedName = full_name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        // ตรวจสอบความยาว Full Name
        if (normalizedName.length > 100) {
            return res.status(400).json({
                success: false,
                message: 'Full name must not exceed 100 characters'
            });
        }

        // ตรวจสอบรูปแบบ Email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            normalizedEmail.length > 254 ||
            !emailRegex.test(normalizedEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email address'
            });
        }

        // ตรวจสอบความยาว Password
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters'
            });
        }

        // bcrypt รองรับ Password สูงสุด 72 bytes
        if (Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({
                success: false,
                message: 'Password must not exceed 72 bytes'
            });
        }

        // ตรวจสอบ Email ซ้ำ
        const existingUser = await pool.query(
            'SELECT user_id FROM users WHERE email = $1',
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Email already exists'
            });
        }

        // Hash Password
        const hashedPassword = await bcrypt.hash(password, 12);

        // บันทึก User ลง Database
        // กำหนด Role เป็น customer เท่านั้น
        const result = await pool.query(
            `INSERT INTO users
                (full_name, email, password, role)
             VALUES ($1, $2, $3, $4)
             RETURNING user_id, full_name, email, role, created_at`,
            [
                normalizedName,
                normalizedEmail,
                hashedPassword,
                'customer'
            ]
        );

        return res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Register Error:', error.message);

        // ป้องกันกรณีสมัคร Email ซ้ำพร้อมกัน
        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Email already exists'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


// =====================================
// LOGIN
// =====================================

const login = async (req, res) => {
    try {
        const {
            email,
            password
        } = req.body || {};

        // ตรวจสอบชนิดข้อมูล
        if (
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid input data'
            });
        }

        // ตรวจสอบข้อมูลที่จำเป็น
        if (!email.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // ตรวจสอบรูปแบบ Email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            normalizedEmail.length > 254 ||
            !emailRegex.test(normalizedEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email address'
            });
        }

        // ตรวจสอบ JWT Secret
        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET is not configured');

            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }

        // ค้นหา User
        const result = await pool.query(
            `SELECT
                user_id,
                full_name,
                email,
                password,
                role
             FROM users
             WHERE email = $1`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const user = result.rows[0];

        // เปรียบเทียบ Password กับ Hash
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // สร้าง JWT Token
        const token = jwt.sign(
            {
                sub: user.user_id,
                role: user.role,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1d'
            }
        );

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                user_id: user.user_id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


module.exports = {
    register,
    login
};

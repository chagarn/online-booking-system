const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        // ตรวจสอบว่ามี Authorization Header หรือไม่
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Access token is required'
            });
        }

        // ตรวจสอบว่า JWT_SECRET ถูกตั้งค่าไว้หรือไม่
        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET is not configured');

            return res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }

        // ตัดคำว่า Bearer ออก
        const token = authHeader.split(' ')[1];

        // ตรวจสอบ Token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // เก็บข้อมูล User ไว้ใน Request
        req.user = {
            user_id: decoded.sub,
            role: decoded.role,
            email: decoded.email
        };

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token'
        });
    }
};

module.exports = authenticateToken;
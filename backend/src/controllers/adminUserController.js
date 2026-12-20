
const pool = require('../config/db');

// GET: ดูรายชื่อผู้ใช้ทั้งหมด
const getAllUsers = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                user_id,
                full_name,
                email,
                role,
                created_at
             FROM users
             ORDER BY user_id ASC`
        );

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            users: result.rows
        });

    } catch (error) {
        console.error('Get All Users Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve users'
        });
    }
};


// GET: ดูรายละเอียดผู้ใช้ตาม ID
const getUserById = async (req, res) => {
    try {
        const userId = Number(req.params.id);

        // ตรวจสอบ User ID
        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID'
            });
        }

        const result = await pool.query(
            `SELECT
                user_id,
                full_name,
                email,
                role,
                created_at
             FROM users
             WHERE user_id = $1`,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            user: result.rows[0]
        });

    } catch (error) {
        console.error('Get User Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve user'
        });
    }
};


// PATCH: เปลี่ยน Role ของผู้ใช้
const updateUserRole = async (req, res) => {
    try {
        const userId = Number(req.params.id);
        const { role } = req.body || {};

        // ตรวจสอบ User ID
        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID'
            });
        }

        // ตรวจสอบ Role
        const allowedRoles = ['admin', 'customer'];

        if (
            typeof role !== 'string' ||
            !allowedRoles.includes(role)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid role'
            });
        }

        // ป้องกัน Admin เปลี่ยน Role ของตัวเอง
        if (userId === Number(req.user.user_id)) {
            return res.status(403).json({
                success: false,
                message: 'You cannot change your own role'
            });
        }

        // อัปเดต Role
        const result = await pool.query(
            `UPDATE users
             SET role = $1
             WHERE user_id = $2
             RETURNING
                user_id,
                full_name,
                email,
                role,
                created_at`,
            [role, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'User role updated successfully',
            user: result.rows[0]
        });

    } catch (error) {
        console.error('Update User Role Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to update user role'
        });
    }
};


module.exports = {
    getAllUsers,
    getUserById,
    updateUserRole
};

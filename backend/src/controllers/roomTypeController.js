
const pool = require('../config/db');

// ดูประเภทห้องพักทั้งหมด
const getAllRoomTypes = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                type_id,
                type_name,
                description,
                price_per_night,
                capacity
             FROM room_types
             ORDER BY type_id ASC`
        );

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            roomTypes: result.rows
        });

    } catch (error) {
        console.error('Get Room Types Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve room types'
        });
    }
};


// เพิ่มประเภทห้องพักใหม่
const createRoomType = async (req, res) => {
    try {
        const {
            type_name,
            description,
            price_per_night,
            capacity
        } = req.body || {};

        // ตรวจสอบชื่อประเภทห้อง
        if (
            typeof type_name !== 'string' ||
            !type_name.trim() ||
            type_name.trim().length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: 'Room type name is required and must not exceed 100 characters'
            });
        }

        // ตรวจสอบ Description
        if (
            description !== undefined &&
            description !== null &&
            typeof description !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Description must be a string'
            });
        }

        // ตรวจสอบราคา
        const price = Number(price_per_night);

        if (
            price_per_night === undefined ||
            price_per_night === null ||
            price_per_night === '' ||
            !Number.isFinite(price) ||
            price < 0 ||
            price > 999999999
        ) {
            return res.status(400).json({
                success: false,
                message: 'Price must be a valid non-negative number'
            });
        }

        // ตรวจสอบจำนวนผู้เข้าพัก
        if (
            !Number.isInteger(capacity) ||
            capacity <= 0 ||
            capacity > 100
        ) {
            return res.status(400).json({
                success: false,
                message: 'Capacity must be a positive integer'
            });
        }

        // เพิ่มประเภทห้องพัก
        const result = await pool.query(
            `INSERT INTO room_types (
                type_name,
                description,
                price_per_night,
                capacity
            )
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [
                type_name.trim(),
                description?.trim() || null,
                price,
                capacity
            ]
        );

        return res.status(201).json({
            success: true,
            message: 'Room type created successfully',
            roomType: result.rows[0]
        });

    } catch (error) {
        console.error('Create Room Type Error:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Room type already exists'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to create room type'
        });
    }
};


// แก้ไขประเภทห้องพัก
const updateRoomType = async (req, res) => {
    try {
        const typeId = Number(req.params.id);

        const {
            type_name,
            description,
            price_per_night,
            capacity
        } = req.body || {};

        // ตรวจสอบ ID
        if (!Number.isInteger(typeId) || typeId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid room type ID'
            });
        }

        // ตรวจสอบชื่อประเภทห้อง
        if (
            typeof type_name !== 'string' ||
            !type_name.trim() ||
            type_name.trim().length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: 'Room type name is required and must not exceed 100 characters'
            });
        }

        // ตรวจสอบ Description
        if (
            description !== undefined &&
            description !== null &&
            typeof description !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Description must be a string'
            });
        }

        // ตรวจสอบราคา
        const price = Number(price_per_night);

        if (
            price_per_night === undefined ||
            price_per_night === null ||
            price_per_night === '' ||
            !Number.isFinite(price) ||
            price < 0 ||
            price > 999999999
        ) {
            return res.status(400).json({
                success: false,
                message: 'Price must be a valid non-negative number'
            });
        }

        // ตรวจสอบจำนวนผู้เข้าพัก
        if (
            !Number.isInteger(capacity) ||
            capacity <= 0 ||
            capacity > 100
        ) {
            return res.status(400).json({
                success: false,
                message: 'Capacity must be a positive integer'
            });
        }

        // อัปเดตประเภทห้องพัก
        const result = await pool.query(
            `UPDATE room_types
             SET type_name = $1,
                 description = $2,
                 price_per_night = $3,
                 capacity = $4
             WHERE type_id = $5
             RETURNING *`,
            [
                type_name.trim(),
                description?.trim() || null,
                price,
                capacity,
                typeId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Room type not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Room type updated successfully',
            roomType: result.rows[0]
        });

    } catch (error) {
        console.error('Update Room Type Error:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Room type already exists'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to update room type'
        });
    }
};


// ลบประเภทห้องพัก
const deleteRoomType = async (req, res) => {
    try {
        const typeId = Number(req.params.id);

        // ตรวจสอบ ID
        if (!Number.isInteger(typeId) || typeId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid room type ID'
            });
        }

        // ลบประเภทห้องพัก
        const result = await pool.query(
            `DELETE FROM room_types
             WHERE type_id = $1
             RETURNING *`,
            [typeId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Room type not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Room type deleted successfully',
            roomType: result.rows[0]
        });

    } catch (error) {
        console.error('Delete Room Type Error:', error.message);

        // ไม่อนุญาตให้ลบประเภทห้องที่ยังมีห้องใช้งานอยู่
        if (error.code === '23503') {
            return res.status(409).json({
                success: false,
                message: 'Cannot delete room type because rooms are using it'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to delete room type'
        });
    }
};


module.exports = {
    getAllRoomTypes,
    createRoomType,
    updateRoomType,
    deleteRoomType
};

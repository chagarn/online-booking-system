
const pool = require('../config/db');

// เพิ่มห้องพักใหม่
const createRoom = async (req, res) => {
    try {
        const { room_number, type_id } = req.body;

        // ตรวจสอบข้อมูลที่ส่งมา
        if (!room_number || !Number.isInteger(type_id) || type_id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Room number and valid type_id are required'
            });
        }

        // ตรวจสอบว่ามี Room Type นี้หรือไม่
        const typeResult = await pool.query(
            'SELECT type_id FROM room_types WHERE type_id = $1',
            [type_id]
        );

        if (typeResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Room type not found'
            });
        }

        // เพิ่มห้องพัก
        const result = await pool.query(
            `INSERT INTO rooms (room_number, type_id)
             VALUES ($1, $2)
             RETURNING *`,
            [room_number.trim(), type_id]
        );

        return res.status(201).json({
            success: true,
            message: 'Room created successfully',
            room: result.rows[0]
        });

    } catch (error) {
        console.error('Create Room Error:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'Room number already exists'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to create room'
        });
    }
};

// เปลี่ยนสถานะห้องพัก
const updateRoomStatus = async (req, res) => {
    try {
        const roomId = Number(req.params.id);
        const { status } = req.body;

        if (!Number.isInteger(roomId) || roomId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid room ID'
            });
        }

        const allowedStatus = ['available', 'maintenance'];

        if (!allowedStatus.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid room status'
            });
        }

        const result = await pool.query(
            `UPDATE rooms
             SET status = $1
             WHERE room_id = $2
             RETURNING *`,
            [status, roomId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Room status updated successfully',
            room: result.rows[0]
        });

    } catch (error) {
        console.error('Update Room Status Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to update room status'
        });
    }
};

module.exports = {
    createRoom,
    updateRoomStatus
};

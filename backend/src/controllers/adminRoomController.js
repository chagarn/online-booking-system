
const pool = require('../config/db');

// เพิ่มห้องพักใหม่
const createRoom = async (req, res) => {
    try {
        const { room_number, type_id } = req.body || {};

        // ตรวจสอบหมายเลขห้อง
        if (
            typeof room_number !== 'string' ||
            !room_number.trim() ||
            !Number.isInteger(type_id) ||
            type_id <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Room number and valid type_id are required'
            });
        }

        const cleanRoomNumber = room_number.trim();

        // ตรวจสอบว่ามี Room Type นี้หรือไม่
        const typeResult = await pool.query(
            `SELECT type_id
             FROM room_types
             WHERE type_id = $1`,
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
            [cleanRoomNumber, type_id]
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
    let client;
    let transactionStarted = false;

    try {
        const roomId = Number(req.params.id);
        const { status } = req.body || {};

        // ตรวจสอบ Room ID
        if (!Number.isInteger(roomId) || roomId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid room ID'
            });
        }

        // ตรวจสอบสถานะที่อนุญาต
        const allowedStatus = ['available', 'maintenance'];

        if (
            typeof status !== 'string' ||
            !allowedStatus.includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid room status'
            });
        }

        client = await pool.connect();

        await client.query('BEGIN');
        transactionStarted = true;

        // ตรวจสอบห้องและล็อกแถวไว้ระหว่าง Transaction
        const roomResult = await client.query(
            `SELECT room_id, status
             FROM rooms
             WHERE room_id = $1
             FOR UPDATE`,
            [roomId]
        );

        if (roomResult.rows.length === 0) {
            await client.query('ROLLBACK');
            transactionStarted = false;

            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        // ป้องกันการปิดห้องที่ยังมี Booking อยู่
        if (status === 'maintenance') {
            const bookingResult = await client.query(
                `SELECT booking_id
                 FROM bookings
                 WHERE room_id = $1
                   AND status IN ('pending', 'confirmed')
                   AND check_out > CURRENT_DATE
                 LIMIT 1`,
                [roomId]
            );

            if (bookingResult.rows.length > 0) {
                await client.query('ROLLBACK');
                transactionStarted = false;

                return res.status(409).json({
                    success: false,
                    message: 'Cannot set room to maintenance because it has active bookings'
                });
            }
        }

        // อัปเดตสถานะห้อง
        const result = await client.query(
            `UPDATE rooms
             SET status = $1
             WHERE room_id = $2
             RETURNING *`,
            [status, roomId]
        );

        await client.query('COMMIT');
        transactionStarted = false;

        return res.status(200).json({
            success: true,
            message: 'Room status updated successfully',
            room: result.rows[0]
        });

    } catch (error) {
        if (transactionStarted && client) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error('Rollback Error:', rollbackError.message);
            }
        }

        console.error('Update Room Status Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to update room status'
        });

    } finally {
        if (client) {
            client.release();
        }
    }
};


module.exports = {
    createRoom,
    updateRoomStatus
};

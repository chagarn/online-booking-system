
const pool = require('../config/db');

// GET: ดูรายการจองทั้งหมด
const getAllBookings = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                b.booking_id,
                b.booking_code,
                u.full_name,
                u.email,
                r.room_number,
                rt.type_name,
                b.check_in,
                b.check_out,
                b.guests,
                b.total_price,
                b.status,
                b.created_at
             FROM bookings b
             JOIN users u
                ON b.user_id = u.user_id
             JOIN rooms r
                ON b.room_id = r.room_id
             JOIN room_types rt
                ON r.type_id = rt.type_id
             ORDER BY b.created_at DESC`
        );

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            data: result.rows
        });

    } catch (error) {
        console.error('Get All Bookings Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve bookings'
        });
    }
};


// PATCH: เปลี่ยนสถานะ Booking
const updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body || {};

        // ตรวจสอบ Booking ID
        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking ID'
            });
        }

        // ตรวจสอบสถานะที่อนุญาต
        const allowedStatuses = [
            'pending',
            'confirmed',
            'cancelled',
            'completed'
        ];

        if (
            typeof status !== 'string' ||
            !allowedStatuses.includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking status'
            });
        }

        // ค้นหา Booking ปัจจุบัน
        const bookingResult = await pool.query(
            `SELECT booking_id, status
             FROM bookings
             WHERE booking_id = $1`,
            [id]
        );

        if (bookingResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        const currentStatus = bookingResult.rows[0].status;

        // กำหนดกฎการเปลี่ยนสถานะ
        const allowedTransitions = {
            pending: ['confirmed', 'cancelled'],
            confirmed: ['cancelled', 'completed'],
            cancelled: [],
            completed: []
        };

        if (!allowedTransitions[currentStatus]?.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change booking status from ${currentStatus} to ${status}`
            });
        }

        // อัปเดตสถานะ Booking
        const result = await pool.query(
            `UPDATE bookings
             SET status = $1
             WHERE booking_id = $2
             RETURNING booking_id, booking_code, status`,
            [status, id]
        );

        return res.status(200).json({
            success: true,
            message: 'Booking status updated successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Update Booking Status Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to update booking status'
        });
    }
};


module.exports = {
    getAllBookings,
    updateBookingStatus
};


const pool = require('../config/db');
const { randomBytes } = require('crypto');

// POST: สร้างรายการจองห้องพัก
const createBooking = async (req, res) => {
    const {
        room_id,
        check_in,
        check_out,
        guests
    } = req.body || {};

    // ตรวจสอบข้อมูลที่จำเป็น
    if (!room_id || !check_in || !check_out || guests === undefined) {
        return res.status(400).json({
            success: false,
            message: 'Please provide room_id, check_in, check_out and guests'
        });
    }

    // ตรวจสอบ Room ID
    const roomId = Number(room_id);

    if (!Number.isInteger(roomId) || roomId <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid room ID'
        });
    }

    // ตรวจสอบจำนวนผู้เข้าพัก
    const guestCount = Number(guests);

    if (!Number.isInteger(guestCount) || guestCount <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Guests must be a positive integer'
        });
    }

    // ตรวจสอบรูปแบบวันที่ YYYY-MM-DD
    const isValidDate = (date) => {
        if (
            typeof date !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date)
        ) {
            return false;
        }

        const parsed = new Date(`${date}T00:00:00Z`);

        return (
            !Number.isNaN(parsed.getTime()) &&
            parsed.toISOString().slice(0, 10) === date
        );
    };

    if (!isValidDate(check_in) || !isValidDate(check_out)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid date format. Use YYYY-MM-DD'
        });
    }

    if (check_out <= check_in) {
        return res.status(400).json({
            success: false,
            message: 'Check-out must be after check-in'
        });
    }

    let client;
    let transactionStarted = false;

    try {
        // เชื่อมต่อ Database
        client = await pool.connect();

        // เริ่ม Transaction
        await client.query('BEGIN');
        transactionStarted = true;

        // ตรวจสอบ Check-in Date ต้องไม่อยู่ในอดีต
        const dateResult = await client.query(
            'SELECT $1::date < CURRENT_DATE AS is_past',
            [check_in]
        );

        if (dateResult.rows[0].is_past) {
            await client.query('ROLLBACK');
            transactionStarted = false;

            return res.status(400).json({
                success: false,
                message: 'Check-in date cannot be in the past'
            });
        }

        // ดึงข้อมูลห้องและล็อกแถวห้องไว้
        const roomResult = await client.query(
            `SELECT
                r.room_id,
                r.room_number,
                r.status,
                rt.price_per_night,
                rt.capacity
             FROM rooms r
             JOIN room_types rt
                ON r.type_id = rt.type_id
             WHERE r.room_id = $1
             FOR UPDATE OF r`,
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

        const room = roomResult.rows[0];

        // ตรวจสอบสถานะห้อง
        if (room.status !== 'available') {
            await client.query('ROLLBACK');
            transactionStarted = false;

            return res.status(409).json({
                success: false,
                message: 'Room is not available for booking'
            });
        }

        // ตรวจสอบจำนวนผู้เข้าพัก
        if (guestCount > room.capacity) {
            await client.query('ROLLBACK');
            transactionStarted = false;

            return res.status(400).json({
                success: false,
                message: `Maximum capacity is ${room.capacity} guests`
            });
        }

        // ตรวจสอบ Booking ที่มีวันที่ทับซ้อนกัน
        const bookingConflict = await client.query(
            `SELECT booking_id
             FROM bookings
             WHERE room_id = $1
               AND status <> 'cancelled'
               AND check_in < $3::date
               AND check_out > $2::date
             LIMIT 1`,
            [roomId, check_in, check_out]
        );

        if (bookingConflict.rows.length > 0) {
            await client.query('ROLLBACK');
            transactionStarted = false;

            return res.status(409).json({
                success: false,
                message: 'Room is already booked for the selected dates'
            });
        }

        // คำนวณจำนวนคืน
        const millisecondsPerDay = 24 * 60 * 60 * 1000;

        const nights = (
            Date.parse(`${check_out}T00:00:00Z`) -
            Date.parse(`${check_in}T00:00:00Z`)
        ) / millisecondsPerDay;

        // ให้ PostgreSQL คำนวณราคารวมเพื่อรักษาความแม่นยำ
        const priceResult = await client.query(
            `SELECT
                ($1::numeric * $2::integer)::numeric(12, 2)
                AS total_price`,
            [room.price_per_night, nights]
        );

        const totalPrice = priceResult.rows[0].total_price;

        // สร้าง Booking Code
        const bookingCode =
            `BK-${Date.now()}-${randomBytes(4).toString('hex').toUpperCase()}`;

        // บันทึก Booking
        const result = await client.query(
            `INSERT INTO bookings (
                booking_code,
                user_id,
                room_id,
                check_in,
                check_out,
                guests,
                total_price,
                status
             )
             VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
             RETURNING *`,
            [
                bookingCode,
                req.user.user_id,
                roomId,
                check_in,
                check_out,
                guestCount,
                totalPrice
            ]
        );

        // ยืนยัน Transaction
        await client.query('COMMIT');
        transactionStarted = false;

        return res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            data: {
                ...result.rows[0],
                room_number: room.room_number,
                type_capacity: room.capacity,
                price_per_night: room.price_per_night,
                nights
            }
        });

    } catch (error) {
        // Rollback เฉพาะเมื่อ Transaction ยังเริ่มอยู่
        if (client && transactionStarted) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error(
                    'Create Booking Rollback Error:',
                    rollbackError.message
                );
            }
        }

        console.error('Create Booking Error:', error.message);

        // PostgreSQL Exclusion Constraint
        if (error.code === '23P01') {
            return res.status(409).json({
                success: false,
                message: 'This room is already booked for the selected dates'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to create booking'
        });

    } finally {
        // คืน Connection กลับสู่ Pool
        if (client) {
            client.release();
        }
    }
};


// GET: ดูรายการ Booking ของตัวเอง
const getMyBookings = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const result = await pool.query(
            `SELECT
                b.booking_id,
                b.booking_code,
                b.check_in,
                b.check_out,
                b.guests,
                b.total_price,
                b.status,
                b.created_at,
                r.room_number,
                rt.type_name,
                rt.price_per_night
             FROM bookings b
             JOIN rooms r
                ON b.room_id = r.room_id
             JOIN room_types rt
                ON r.type_id = rt.type_id
             WHERE b.user_id = $1
             ORDER BY b.created_at DESC`,
            [userId]
        );

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            data: result.rows
        });

    } catch (error) {
        console.error('Get My Bookings Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve bookings'
        });
    }
};


// GET: ดูรายละเอียด Booking ของตัวเอง
const getMyBookingById = async (req, res) => {
    try {
        const { id } = req.params;

        // ตรวจสอบ Booking ID
        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking ID'
            });
        }

        const result = await pool.query(
            `SELECT
                b.booking_id,
                b.booking_code,
                b.check_in,
                b.check_out,
                b.guests,
                b.total_price,
                b.status,
                b.created_at,
                r.room_number,
                rt.type_name,
                rt.description,
                rt.price_per_night,
                rt.capacity
             FROM bookings b
             JOIN rooms r
                ON b.room_id = r.room_id
             JOIN room_types rt
                ON r.type_id = rt.type_id
             WHERE b.booking_id = $1
               AND b.user_id = $2`,
            [id, req.user.user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        return res.status(200).json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Get Booking Detail Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve booking'
        });
    }
};


// PATCH: ยกเลิก Booking ของตัวเอง
const cancelBooking = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.user_id;

    // ตรวจสอบ Booking ID
    if (!/^\d+$/.test(id)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid booking ID'
        });
    }

    let client;
    let transactionStarted = false;

    try {
        // เชื่อมต่อ Database
        client = await pool.connect();

        // เริ่ม Transaction
        await client.query('BEGIN');
        transactionStarted = true;

        // ค้นหา Booking ของ Customer คนนี้และล็อกแถวไว้
        const bookingResult = await client.query(
            `SELECT booking_id, booking_code, status
             FROM bookings
             WHERE booking_id = $1
               AND user_id = $2
             FOR UPDATE`,
            [id, userId]
        );

        // ไม่พบ Booking หรือไม่ใช่เจ้าของ
        if (bookingResult.rows.length === 0) {
            await client.query('ROLLBACK');
            transactionStarted = false;

            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        const booking = bookingResult.rows[0];

        // ตรวจสอบสถานะ Booking
        if (!['pending', 'confirmed'].includes(booking.status)) {
            await client.query('ROLLBACK');
            transactionStarted = false;

            return res.status(400).json({
                success: false,
                message: `Cannot cancel booking with status: ${booking.status}`
            });
        }

        // เปลี่ยนสถานะ Booking เป็น cancelled
        const result = await client.query(
            `UPDATE bookings
             SET status = 'cancelled'
             WHERE booking_id = $1
             RETURNING booking_id, booking_code, status`,
            [id]
        );

        // ยืนยัน Transaction
        await client.query('COMMIT');
        transactionStarted = false;

        return res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            data: result.rows[0]
        });

    } catch (error) {
        // Rollback เมื่อเกิดข้อผิดพลาด
        if (client && transactionStarted) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error(
                    'Cancel Booking Rollback Error:',
                    rollbackError.message
                );
            }
        }

        console.error('Cancel Booking Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to cancel booking'
        });

    } finally {
        // คืน Connection กลับสู่ Pool
        if (client) {
            client.release();
        }
    }
};


module.exports = {
    createBooking,
    getMyBookings,
    getMyBookingById,
    cancelBooking
};

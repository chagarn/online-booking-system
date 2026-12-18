
const pool = require('../config/db');

// Customer ชำระเงินแบบจำลอง
const createPayment = async (req, res) => {
    const { booking_id, payment_method } = req.body;
    const userId = req.user.user_id;

    const allowedMethods = [
        'credit_card',
        'bank_transfer',
        'cash',
        'mock'
    ];

    if (!Number.isInteger(booking_id) || booking_id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid booking ID'
        });
    }

    if (!allowedMethods.includes(payment_method)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid payment method'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // ตรวจสอบ Booking และล็อกข้อมูล
        const bookingResult = await client.query(
            `SELECT booking_id, total_price, status
             FROM bookings
             WHERE booking_id = $1
               AND user_id = $2
             FOR UPDATE`,
            [booking_id, userId]
        );

        if (bookingResult.rows.length === 0) {
            await client.query('ROLLBACK');

            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        const booking = bookingResult.rows[0];

        if (booking.status !== 'pending') {
            await client.query('ROLLBACK');

            return res.status(400).json({
                success: false,
                message: 'Booking is not eligible for payment'
            });
        }

        // ตรวจสอบว่ามี Payment แล้วหรือไม่
        const existingPayment = await client.query(
            `SELECT payment_id
             FROM payments
             WHERE booking_id = $1`,
            [booking_id]
        );

        if (existingPayment.rows.length > 0) {
            await client.query('ROLLBACK');

            return res.status(409).json({
                success: false,
                message: 'Payment already exists'
            });
        }

        // บันทึก Payment แบบจำลอง
        const paymentResult = await client.query(
            `INSERT INTO payments
             (booking_id, amount, payment_method, payment_status, paid_at)
             VALUES ($1, $2, $3, 'successful', CURRENT_TIMESTAMP)
             RETURNING payment_id, booking_id, amount,
                       payment_method, payment_status, paid_at`,
            [booking_id, booking.total_price, payment_method]
        );

        // เปลี่ยนสถานะ Booking เป็น confirmed
        await client.query(
            `UPDATE bookings
             SET status = 'confirmed'
             WHERE booking_id = $1`,
            [booking_id]
        );

        await client.query('COMMIT');

        return res.status(201).json({
            success: true,
            message: 'Payment successful',
            data: paymentResult.rows[0]
        });

    } catch (error) {
        await client.query('ROLLBACK');

        console.error('Create Payment Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Payment failed'
        });

    } finally {
        client.release();
    }
};

const getMyPayments = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const result = await pool.query(
            `SELECT
                p.payment_id,
                p.booking_id,
                b.booking_code,
                p.amount,
                p.payment_method,
                p.payment_status,
                p.paid_at
            FROM payments p
            JOIN bookings b ON p.booking_id = b.booking_id
            WHERE b.user_id = $1
            ORDER BY p.paid_at DESC`,
            [userId]
        );

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            payments: result.rows
        });

    } catch (error) {
        console.error('Get My Payments Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve payment history'
        });
    }
};

module.exports = {
    createPayment,
    getMyPayments
};

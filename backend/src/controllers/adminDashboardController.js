
const pool = require('../config/db');

// GET Admin Dashboard Statistics
const getDashboardStats = async (req, res) => {
    try {
        // 1. Booking Statistics
        const bookingStats = await pool.query(`
            SELECT
                COUNT(*) AS total_bookings,
                COUNT(*) FILTER (WHERE status = 'pending') AS pending_bookings,
                COUNT(*) FILTER (WHERE status = 'confirmed') AS confirmed_bookings,
                COUNT(*) FILTER (WHERE status = 'cancelled') AS cancelled_bookings,
                COUNT(*) FILTER (WHERE status = 'completed') AS completed_bookings
            FROM bookings
        `);

        // 2. Revenue Statistics
        const revenueStats = await pool.query(`
            SELECT
                COALESCE(SUM(amount) FILTER (
                    WHERE payment_status = 'successful'
                ), 0) AS total_revenue,
                COUNT(*) FILTER (
                    WHERE payment_status = 'successful'
                ) AS successful_payments,
                COUNT(*) FILTER (
                    WHERE payment_status = 'pending'
                ) AS pending_payments,
                COUNT(*) FILTER (
                    WHERE payment_status = 'failed'
                ) AS failed_payments
            FROM payments
        `);

        // 3. Room Statistics
        const roomStats = await pool.query(`
            SELECT
                COUNT(*) AS total_rooms,
                COUNT(*) FILTER (
                    WHERE status = 'available'
                ) AS available_rooms,
                COUNT(*) FILTER (
                    WHERE status = 'maintenance'
                ) AS maintenance_rooms
            FROM rooms
        `);

        return res.status(200).json({
            success: true,
            dashboard: {
                bookings: bookingStats.rows[0],
                revenue: revenueStats.rows[0],
                rooms: roomStats.rows[0]
            }
        });

    } catch (error) {
        console.error('Get Dashboard Stats Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


// GET Recent Bookings
const getRecentBookings = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                b.booking_id,
                b.booking_code,
                u.full_name AS customer_name,
                u.email AS customer_email,
                r.room_number,
                rt.type_name AS room_type,
                b.check_in,
                b.check_out,
                b.guests,
                b.total_price,
                b.status,
                b.created_at
            FROM bookings b
            JOIN users u ON b.user_id = u.user_id
            JOIN rooms r ON b.room_id = r.room_id
            JOIN room_types rt ON r.type_id = rt.type_id
            ORDER BY b.created_at DESC
            LIMIT 5
        `);

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            bookings: result.rows
        });

    } catch (error) {
        console.error('Get Recent Bookings Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


// GET Booking Statistics for Last 7 Days
const getBookingStatsLast7Days = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                date_series.booking_date,
                COUNT(b.booking_id) AS total_bookings
            FROM generate_series(
                CURRENT_DATE - INTERVAL '6 days',
                CURRENT_DATE,
                INTERVAL '1 day'
            ) AS date_series(booking_date)
            LEFT JOIN bookings b
                ON b.created_at >= date_series.booking_date
                AND b.created_at < date_series.booking_date + INTERVAL '1 day'
            GROUP BY date_series.booking_date
            ORDER BY date_series.booking_date ASC
        `);

        return res.status(200).json({
            success: true,
            period: 'last_7_days',
            statistics: result.rows
        });

    } catch (error) {
        console.error('Get Booking Stats Last 7 Days Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


module.exports = {
    getDashboardStats,
    getRecentBookings,
    getBookingStatsLast7Days
};

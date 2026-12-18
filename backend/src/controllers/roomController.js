
const pool = require('../config/db');

// GET: แสดงรายการห้องพักทั้งหมด
const getAllRooms = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                r.room_id,
                r.room_number,
                rt.type_name,
                rt.description,
                rt.price_per_night,
                rt.capacity,
                r.status
            FROM rooms r
            JOIN room_types rt
                ON r.type_id = rt.type_id
            ORDER BY r.room_number ASC
        `);

        res.json({
            success: true,
            count: result.rows.length,
            data: result.rows
        });

    } catch (error) {
        console.error('Get Rooms Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to retrieve rooms'
        });
    }
};

// GET: แสดงรายละเอียดห้องพักตาม ID
const getRoomById = async (req, res) => {
    try {
        const { id } = req.params;

        // ตรวจสอบว่า ID เป็นตัวเลขหรือไม่
        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid room ID'
            });
        }

        const result = await pool.query(`
            SELECT
                r.room_id,
                r.room_number,
                rt.type_name,
                rt.description,
                rt.price_per_night,
                rt.capacity,
                r.status
            FROM rooms r
            JOIN room_types rt
                ON r.type_id = rt.type_id
            WHERE r.room_id = $1
        `, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Room not found'
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Get Room Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to retrieve room'
        });
    }
};


// GET: ตรวจสอบห้องว่างตามวันที่เข้าพัก
const getAvailableRooms = async (req, res) => {
    try {
        const { check_in, check_out, guests } = req.query;

        // ตรวจสอบว่ากรอกข้อมูลครบหรือไม่
        if (!check_in || !check_out || !guests) {
            return res.status(400).json({
                success: false,
                message: 'Please provide check_in, check_out and guests'
            });
        }

        // ตรวจสอบรูปแบบวันที่ YYYY-MM-DD
        const isValidDate = (date) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
                return false;
            }

            const parsed = new Date(`${date}T00:00:00Z`);

            return !Number.isNaN(parsed.getTime()) &&
                parsed.toISOString().slice(0, 10) === date;
        };

        if (!isValidDate(check_in) || !isValidDate(check_out)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid date format. Use YYYY-MM-DD'
            });
        }

        // ตรวจสอบ Check-out ต้องอยู่หลัง Check-in
        if (check_out <= check_in) {
            return res.status(400).json({
                success: false,
                message: 'Check-out must be after check-in'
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

        // ค้นหาห้องที่ว่าง
        const result = await pool.query(`
            SELECT
                r.room_id,
                r.room_number,
                rt.type_name,
                rt.description,
                rt.price_per_night,
                rt.capacity,
                r.status
            FROM rooms r
            JOIN room_types rt
                ON r.type_id = rt.type_id
            WHERE r.status = 'available'
                AND rt.capacity >= $3
                AND NOT EXISTS (
                    SELECT 1
                    FROM bookings b
                    WHERE b.room_id = r.room_id
                        AND b.status <> 'cancelled'
                        AND b.check_in < $2
                        AND b.check_out > $1
                )
            ORDER BY r.room_number ASC
        `, [check_in, check_out, guestCount]);

        res.json({
            success: true,
            message: 'Available rooms retrieved successfully',
            count: result.rows.length,
            search: {
                check_in,
                check_out,
                guests: guestCount
            },
            data: result.rows
        });

    } catch (error) {
        console.error('Room Availability Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to check room availability'
        });
    }
};


module.exports = {
    getAllRooms,
    getRoomById,
    getAvailableRooms
};

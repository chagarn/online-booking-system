
const { Pool } = require('pg');

// สร้าง Connection Pool
const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    // จำนวน Connection สูงสุด
    max: 10,

    // เวลารอ Connection (มิลลิวินาที)
    idleTimeoutMillis: 30000,

    // เวลารอเชื่อมต่อ (มิลลิวินาที)
    connectionTimeoutMillis: 5000,
});

// ตรวจสอบ Error ที่เกิดกับ Connection ที่ไม่ได้ใช้งาน
pool.on('error', (err) => {
    console.error('Unexpected database error:', err);
});

// ส่งออก pool ให้ไฟล์อื่นเรียกใช้งาน
module.exports = pool;

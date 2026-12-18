
const express = require('express');
const router = express.Router();

const {
    getAllRooms,
    getRoomById,
    getAvailableRooms
} = require('../controllers/roomController');

// GET /api/rooms
router.get('/', getAllRooms);

// GET /api/rooms/availability
router.get('/availability', getAvailableRooms);

// GET /api/rooms/:id
router.get('/:id', getRoomById);

module.exports = router;

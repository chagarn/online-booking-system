
import { useEffect, useState } from 'react';
import {
    RefreshCw,
    BedDouble,
    Users,
    Plus,
    X
} from 'lucide-react';
import api from '../services/api';

function Rooms() {
    const [rooms, setRooms] = useState([]);
    const [roomTypes, setRoomTypes] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [roomNumber, setRoomNumber] = useState('');
    const [typeId, setTypeId] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchRooms = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/rooms');
            setRooms(response.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to load rooms.'
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchRoomTypes = async () => {
        try {
            const response = await api.get('/admin/room-types');
            setRoomTypes(response.data.roomTypes || []);
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to load room types.'
            );
        }
    };

    useEffect(() => {
        fetchRooms();
        fetchRoomTypes();
    }, []);

    const availableRooms = rooms.filter(
        (room) => room.status === 'available'
    ).length;

    const maintenanceRooms = rooms.filter(
        (room) => room.status === 'maintenance'
    ).length;

    const selectedType = roomTypes.find(
        (type) => String(type.type_id) === typeId
    );

    const handleAddRoom = async (e) => {
        e.preventDefault();

        if (!roomNumber.trim() || !typeId) {
            setError('Please enter room number and select room type.');
            return;
        }

        try {
            setSubmitting(true);
            setError('');
            setMessage('');

            const response = await api.post('/admin/rooms', {
                room_number: roomNumber.trim(),
                type_id: Number(typeId)
            });

            setMessage(response.data.message || 'Room created successfully.');

            setRoomNumber('');
            setTypeId('');
            setShowForm(false);

            await fetchRooms();
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to create room.'
            );
        } finally {
            setSubmitting(false);
        }
    };


    const handleUpdateStatus = async (roomId, newStatus) => {
        try {
            setError('');
            setMessage('');

            await api.patch(`/admin/rooms/${roomId}/status`, {
                status: newStatus
            });

            setMessage('Room status updated successfully.');

            await fetchRooms();
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to update room status.'
            );
        }
    };


    return (
        <div className="rooms-page">
            <div className="page-header">
                <div>
                    <h1>Room Management</h1>
                    <p>Manage hotel rooms and their availability.</p>
                </div>

                <div className="room-actions">
                    <button
                        className="refresh-button"
                        onClick={fetchRooms}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <button
                        className="add-room-button"
                        onClick={() => {
                            setError('');
                            setMessage('');
                            setShowForm(true);
                        }}
                    >
                        <Plus size={17} />
                        Add Room
                    </button>
                </div>
            </div>

            {message && (
                <p className="room-success-message">{message}</p>
            )}

            {error && (
                <p className="room-error-message">{error}</p>
            )}

            {showForm && (
                <div className="room-form-card">
                    <div className="room-form-header">
                        <h2>Add New Room</h2>

                        <button
                            type="button"
                            className="close-form-button"
                            onClick={() => setShowForm(false)}
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleAddRoom}>
                        <div className="room-form-grid">
                            <div className="room-form-group">
                                <label>Room Number</label>
                                <input
                                    type="text"
                                    placeholder="e.g. 501"
                                    value={roomNumber}
                                    onChange={(e) =>
                                        setRoomNumber(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="room-form-group">
                                <label>Room Type</label>
                                <select
                                    value={typeId}
                                    onChange={(e) =>
                                        setTypeId(e.target.value)
                                    }
                                    required
                                >
                                    <option value="">Select room type</option>

                                    {roomTypes.map((type) => (
                                        <option
                                            key={type.type_id}
                                            value={type.type_id}
                                        >
                                            {type.type_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {selectedType && (
                            <div className="selected-room-info">
                                <p>
                                    Price: ฿
                                    {Number(
                                        selectedType.price_per_night
                                    ).toLocaleString('en-US')} / night
                                </p>

                                <p>
                                    Capacity: {selectedType.capacity} guests
                                </p>
                            </div>
                        )}

                        <div className="room-form-actions">
                            <button
                                type="button"
                                className="cancel-room-button"
                                onClick={() => setShowForm(false)}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="add-room-button"
                                disabled={submitting}
                            >
                                {submitting ? 'Adding...' : 'Add Room'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="room-summary">
                <div className="room-summary-card">
                    <BedDouble size={22} />
                    <div>
                        <p>Total Rooms</p>
                        <h2>{rooms.length}</h2>
                    </div>
                </div>

                <div className="room-summary-card">
                    <BedDouble size={22} />
                    <div>
                        <p>Available Rooms</p>
                        <h2>{availableRooms}</h2>
                    </div>
                </div>

                <div className="room-summary-card">
                    <BedDouble size={22} />
                    <div>
                        <p>Maintenance Rooms</p>
                        <h2>{maintenanceRooms}</h2>
                    </div>
                </div>
            </div>

            <div className="rooms-section">
                <h2>All Rooms</h2>

                {loading ? (
                    <p className="table-message">Loading rooms...</p>
                ) : rooms.length === 0 ? (
                    <p className="table-message">No rooms found.</p>
                ) : (
                    <div className="table-container">
                        <table className="room-management-table">
                            <thead>
                                <tr>
                                    <th>Room Number</th>
                                    <th>Room Type</th>
                                    <th>Price / Night</th>
                                    <th>Capacity</th>
                                    <th>Description</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {rooms.map((room) => (
                                    <tr key={room.room_id}>
                                        <td>
                                            <strong>{room.room_number}</strong>
                                        </td>
                                        <td>{room.type_name}</td>
                                        <td>
                                            ฿{Number(
                                                room.price_per_night
                                            ).toLocaleString('en-US')}
                                        </td>
                                        <td>
                                            <span className="room-capacity">
                                                <Users size={14} />
                                                {room.capacity}
                                            </span>
                                        </td>
                                        <td>{room.description}</td>
                                        <td>
                                            <select
                                                className="room-status-select"
                                                value={room.status}
                                                onChange={(e) =>
                                                    handleUpdateStatus(room.room_id, e.target.value)
                                                }
                                            >
                                                <option value="available">Available</option>
                                                <option value="maintenance">Maintenance</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Rooms;

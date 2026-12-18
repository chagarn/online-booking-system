
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { BedDouble, Users, Search } from 'lucide-react';

function CustomerRooms() {
    const [rooms, setRooms] = useState([]);
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [guests, setGuests] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searched, setSearched] = useState(false);

    const fetchRooms = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/rooms');
            setRooms(response.data.data || []);
        } catch (error) {
            setError(
                error.response?.data?.message || 'Failed to load rooms'
            );
        } finally {
            setLoading(false);
        }
    };

    const searchAvailability = async (e) => {
        e.preventDefault();

        if (!checkIn || !checkOut) {
            setError('Please select check-in and check-out dates');
            return;
        }

        if (checkOut <= checkIn) {
            setError('Check-out date must be after check-in date');
            return;
        }

        try {
            setLoading(true);
            setError('');
            setSearched(true);

            const response = await api.get('/rooms/availability', {
                params: {
                    check_in: checkIn,
                    check_out: checkOut,
                    guests
                }
            });

            setRooms(response.data.data || []);
        } catch (error) {
            setError(
                error.response?.data?.message || 'Failed to search available rooms'
            );
            setRooms([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRooms();
    }, []);

    return (
        <div className="customer-rooms-page">
            <div className="customer-page-header">
                <h1>Explore Rooms</h1>
                <p>Find the perfect room for your stay.</p>
            </div>

            <form className="availability-search-form" onSubmit={searchAvailability}>
                <div className="availability-field">
                    <label>Check-in</label>
                    <input
                        type="date"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        required
                    />
                </div>

                <div className="availability-field">
                    <label>Check-out</label>
                    <input
                        type="date"
                        value={checkOut}
                        min={checkIn || undefined}
                        onChange={(e) => setCheckOut(e.target.value)}
                        required
                    />
                </div>

                <div className="availability-field">
                    <label>Guests</label>
                    <input
                        type="number"
                        min="1"
                        max="20"
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        required
                    />
                </div>

                <button
                    type="submit"
                    className="customer-primary-button"
                    disabled={loading}
                >
                    <Search size={18} />
                    Search Rooms
                </button>
            </form>

            {searched && (
                <p className="search-result-label">
                    Search results for {checkIn} to {checkOut}, {guests} guest(s)
                </p>
            )}

            {loading && <p>Loading rooms...</p>}
            {error && <p className="customer-error">{error}</p>}

            {!loading && !error && rooms.length === 0 && (
                <p>No rooms found for your search.</p>
            )}

            {!loading && !error && (
                <div className="customer-room-grid">
                    {rooms.map((room) => (
                        <div className="customer-room-card" key={room.room_id}>
                            <div className="customer-room-image">
                                <BedDouble size={48} />
                            </div>

                            <div className="customer-room-content">
                                <span className={`room-status ${room.status}`}>
                                    {room.status}
                                </span>

                                <h2>Room {room.room_number}</h2>
                                <h3>{room.type_name}</h3>
                                <p>{room.description}</p>

                                <div className="customer-room-info">
                                    <span>
                                        <Users size={16} />
                                        {room.capacity} Guests
                                    </span>
                                </div>

                                <div className="customer-room-footer">
                                    <div>
                                        <strong>
                                            ฿{Number(room.price_per_night).toLocaleString()}
                                        </strong>
                                        <small> / night</small>
                                    </div>

                                    <Link
                                        to={`/customer/rooms/${room.room_id}`}
                                        className="customer-view-button"
                                    >
                                        View Details
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default CustomerRooms;

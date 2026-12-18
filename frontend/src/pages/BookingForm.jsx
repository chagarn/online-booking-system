
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, CalendarDays, Users } from 'lucide-react';

function BookingForm() {
    const { roomId } = useParams();
    const navigate = useNavigate();

    const [room, setRoom] = useState(null);
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');
    const [guests, setGuests] = useState(1);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        const fetchRoom = async () => {
            try {
                const response = await api.get(`/rooms/${roomId}`);
                setRoom(response.data.data);
                setGuests(1);
            } catch (error) {
                setError(
                    error.response?.data?.message || 'Failed to load room'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchRoom();
    }, [roomId]);

    const calculateNights = () => {
        if (!checkIn || !checkOut || checkOut <= checkIn) {
            return 0;
        }

        const start = new Date(`${checkIn}T00:00:00Z`);
        const end = new Date(`${checkOut}T00:00:00Z`);

        return (end - start) / (1000 * 60 * 60 * 24);
    };

    const nights = calculateNights();

    const totalPrice = room
        ? Number(room.price_per_night) * nights
        : 0;

    const handleBooking = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess(null);

        if (!room || room.status !== 'available') {
            setError('This room is not available for booking');
            return;
        }

        if (checkOut <= checkIn) {
            setError('Check-out must be after check-in');
            return;
        }

        if (guests < 1 || guests > room.capacity) {
            setError(`Maximum capacity is ${room.capacity} guests`);
            return;
        }

        try {
            setSubmitting(true);

            const response = await api.post('/bookings', {
                room_id: Number(roomId),
                check_in: checkIn,
                check_out: checkOut,
                guests: Number(guests)
            });

            setSuccess(response.data.data);
        } catch (error) {
            setError(
                error.response?.data?.message || 'Failed to create booking'
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <p>Loading booking form...</p>;
    }

    if (!room) {
        return (
            <div>
                <p className="customer-error">
                    {error || 'Room not found'}
                </p>
                <Link to="/customer/rooms">Back to Rooms</Link>
            </div>
        );
    }

    if (success) {
        return (
            <div className="booking-success-card">
                <h1>Booking Created Successfully!</h1>
                <p>Your booking is currently pending.</p>

                <h3>Booking Code</h3>
                <strong>{success.booking_code}</strong>

                <p>Room: {room.room_number}</p>
                <p>Total Price: ฿{Number(success.total_price).toLocaleString()}</p>

                <button
                    onClick={() => navigate('/customer/bookings')}
                    className="customer-primary-button"
                >
                    View My Bookings
                </button>
            </div>
        );
    }

    return (
        <div className="booking-form-page">
            <Link
                to={`/customer/rooms/${roomId}`}
                className="back-to-rooms"
            >
                <ArrowLeft size={18} />
                Back to Room Details
            </Link>

            <div className="booking-form-card">
                <h1>Complete Your Booking</h1>

                <div className="booking-room-summary">
                    <h2>Room {room.room_number}</h2>
                    <p>{room.type_name}</p>
                    <p>{room.description}</p>
                    <strong>
                        ฿{Number(room.price_per_night).toLocaleString()} / night
                    </strong>
                </div>

                <form onSubmit={handleBooking}>
                    <div className="booking-field">
                        <label>
                            <CalendarDays size={16} />
                            Check-in Date
                        </label>
                        <input
                            type="date"
                            value={checkIn}
                            min={new Date().toLocaleDateString('en-CA')}
                            onChange={(e) => setCheckIn(e.target.value)}
                            required
                        />
                    </div>

                    <div className="booking-field">
                        <label>
                            <CalendarDays size={16} />
                            Check-out Date
                        </label>
                        <input
                            type="date"
                            value={checkOut}
                            min={checkIn || new Date().toLocaleDateString('en-CA')}
                            onChange={(e) => setCheckOut(e.target.value)}
                            required
                        />
                    </div>

                    <div className="booking-field">
                        <label>
                            <Users size={16} />
                            Number of Guests
                        </label>
                        <input
                            type="number"
                            min="1"
                            max={room.capacity}
                            value={guests}
                            onChange={(e) => setGuests(Number(e.target.value))}
                            required
                        />
                        <small>Maximum {room.capacity} guests</small>
                    </div>

                    <div className="booking-price-summary">
                        <p>Number of Nights: {nights}</p>
                        <p>Estimated Total:</p>
                        <h2>฿{totalPrice.toLocaleString()}</h2>
                    </div>

                    {error && (
                        <p className="customer-error">{error}</p>
                    )}

                    <button
                        type="submit"
                        className="customer-primary-button"
                        disabled={submitting || room.status !== 'available'}
                    >
                        {submitting ? 'Processing...' : 'Confirm Booking'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default BookingForm;

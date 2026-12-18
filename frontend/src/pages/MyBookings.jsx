
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [cancellingId, setCancellingId] = useState(null);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const response = await api.get('/bookings/my');
            setBookings(response.data.data || []);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to load your bookings'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleCancelBooking = async (bookingId) => {
        const confirmed = window.confirm(
            'Are you sure you want to cancel this booking?'
        );

        if (!confirmed) return;

        try {
            setCancellingId(bookingId);
            await api.patch(`/bookings/${bookingId}/cancel`);

            await fetchBookings();

            alert('Booking cancelled successfully');
        } catch (error) {
            alert(
                error.response?.data?.message ||
                'Unable to cancel booking'
            );
        } finally {
            setCancellingId(null);
        }
    };

    return (
        <div className="my-bookings-page">
            <h1>My Bookings</h1>
            <p>View your room reservation history.</p>

            {error && <p className="booking-error">{error}</p>}

            {!error && bookings.length === 0 && (
                <div className="my-bookings-empty">
                    <h3>No bookings yet</h3>
                    <p>You have not made any room reservations.</p>
                    <Link to="/customer/rooms">
                        Explore Rooms
                    </Link>
                </div>
            )}

            <div className="my-bookings-list">
                {bookings.map((booking) => (
                    <div className="my-booking-card" key={booking.booking_id}>
                        
                        <div className="my-booking-header">
                            <h3>{booking.type_name} - Room {booking.room_number}</h3>
                            <span className={`booking-status ${booking.status}`}>
                                {booking.status}
                            </span>
                        </div>

                        <p>
                            <strong>Booking Code:</strong> {booking.booking_code}
                        </p>

                        <p>
                            <strong>Check-in:</strong>{' '}
                            {new Date(booking.check_in).toLocaleDateString()}
                        </p>

                        <p>
                            <strong>Check-out:</strong>{' '}
                            {new Date(booking.check_out).toLocaleDateString()}
                        </p>

                        <p>
                            <strong>Guests:</strong> {booking.guests}
                        </p>

                        <p>
                            <strong>Total Price:</strong>{' '}
                            ฿{Number(booking.total_price).toLocaleString()}
                        </p>

                        {['pending', 'confirmed'].includes(booking.status) && (
                            <button
                                className="cancel-booking-button"
                                onClick={() => handleCancelBooking(booking.booking_id)}
                                disabled={cancellingId === booking.booking_id}
                            >
                                {cancellingId === booking.booking_id
                                    ? 'Cancelling...'
                                    : 'Cancel Booking'}
                            </button>
                        )}

                        {booking.status === 'pending' && (
                            <Link
                                to={`/customer/payment/${booking.booking_id}`}
                                className="customer-primary-button"
                            >
                                Proceed to Payment
                            </Link>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default MyBookings;

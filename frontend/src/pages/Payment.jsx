
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

function Payment() {
    const { bookingId } = useParams();
    const navigate = useNavigate();

    const [booking, setBooking] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('mock');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [payment, setPayment] = useState(null);

    useEffect(() => {
        fetchBooking();
    }, [bookingId]);

    const fetchBooking = async () => {
        try {
            setLoading(true);

            const response = await api.get(`/bookings/${bookingId}`);

            setBooking(response.data.data);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to load booking details'
            );
        } finally {
            setLoading(false);
        }
    };

    const handlePayment = async (event) => {
        event.preventDefault();

        if (!window.confirm('Confirm this mock payment?')) {
            return;
        }

        try {
            setSubmitting(true);
            setError('');

            const response = await api.post('/payments', {
                booking_id: Number(bookingId),
                payment_method: paymentMethod
            });

            setPayment(response.data.data);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Payment failed'
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="payment-page">Loading...</div>;
    }

    if (error && !booking) {
        return (
            <div className="payment-page">
                <p className="booking-error">{error}</p>
                <Link to="/customer/bookings">Back to My Bookings</Link>
            </div>
        );
    }

    if (payment) {
        return (
            <div className="payment-page">
                <div className="payment-card payment-success">
                    <h1>Payment Successful!</h1>

                    <p>Your booking has been confirmed.</p>

                    <p>
                        <strong>Payment ID:</strong> {payment.payment_id}
                    </p>

                    <p>
                        <strong>Amount:</strong>{' '}
                        ฿{Number(payment.amount).toLocaleString()}
                    </p>

                    <p>
                        <strong>Payment Method:</strong>{' '}
                        {payment.payment_method}
                    </p>

                    <p>
                        <strong>Status:</strong> {payment.payment_status}
                    </p>

                    <button
                        className="customer-primary-button"
                        onClick={() => navigate('/customer/bookings')}
                    >
                        View My Bookings
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="payment-page">
            <div className="payment-card">
                <h1>Payment</h1>
                <p>Review your booking before payment.</p>

                {error && <p className="booking-error">{error}</p>}

                <div className="payment-booking-summary">
                    <p>
                        <strong>Booking Code:</strong>{' '}
                        {booking.booking_code}
                    </p>

                    <p>
                        <strong>Room ID:</strong> {booking.room_id}
                    </p>

                    <p>
                        <strong>Check-in:</strong>{' '}
                        {new Date(booking.check_in).toLocaleDateString()}
                    </p>

                    <p>
                        <strong>Check-out:</strong>{' '}
                        {new Date(booking.check_out).toLocaleDateString()}
                    </p>

                    <h2>
                        Total: ฿
                        {Number(booking.total_price).toLocaleString()}
                    </h2>
                </div>

                {booking.status !== 'pending' ? (
                    <p className="booking-error">
                        This booking is not eligible for payment.
                    </p>
                ) : (
                    <form onSubmit={handlePayment}>
                        <div className="booking-field">
                            <label htmlFor="paymentMethod">
                                Payment Method
                            </label>

                            <select
                                id="paymentMethod"
                                value={paymentMethod}
                                onChange={(event) =>
                                    setPaymentMethod(event.target.value)
                                }
                            >
                                <option value="mock">Mock Payment</option>
                                <option value="credit_card">Credit Card (Mock)</option>
                                <option value="bank_transfer">Bank Transfer (Mock)</option>
                                <option value="cash">Cash (Mock)</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="customer-primary-button"
                            disabled={submitting}
                        >
                            {submitting
                                ? 'Processing...'
                                : 'Confirm Payment'}
                        </button>
                    </form>
                )}

                <Link
                    to="/customer/bookings"
                    className="payment-back-link"
                >
                    Back to My Bookings
                </Link>
            </div>
        </div>
    );
}

export default Payment;

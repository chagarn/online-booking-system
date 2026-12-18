
import { useEffect, useState } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import api from '../services/api';

function Bookings() {
    const [bookings, setBookings] = useState([]);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchBookings = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/admin/bookings');

            setBookings(response.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load bookings.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const filteredBookings = bookings.filter((booking) => {
        const keyword = search.toLowerCase();

        const matchesSearch =
            booking.booking_code?.toLowerCase().includes(keyword) ||
            booking.full_name?.toLowerCase().includes(keyword) ||
            booking.email?.toLowerCase().includes(keyword);

        const matchesStatus =
            statusFilter === 'all' || booking.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const formatPrice = (price) => {
        return Number(price).toLocaleString('en-US', {
            minimumFractionDigits: 2
        });
    };

    const updateBookingStatus = async (bookingId, status) => {
        const confirmed = window.confirm(
            `Are you sure you want to change booking status to ${status}?`
        );

        if (!confirmed) return;

        try {
            await api.patch(
                `/admin/bookings/${bookingId}/status`,
                { status }
            );

            await fetchBookings();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Unable to update booking status.'
            );
        }
    };

    return (
        <div className="dashboard-content">
            <div className="page-header booking-page-header">
                <div>
                    <h1>Booking Management</h1>
                    <p>Manage all customer room reservations.</p>
                </div>

                <button
                    className="refresh-button"
                    onClick={fetchBookings}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            <div className="booking-toolbar">
                <div className="booking-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search booking code or customer..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="completed">Completed</option>
                </select>
            </div>

            <div className="booking-summary">
                Total Bookings: <strong>{filteredBookings.length}</strong>
            </div>

            <div className="table-wrapper booking-management-table">
                {loading ? (
                    <p className="table-message">Loading bookings...</p>
                ) : error ? (
                    <p className="dashboard-error">{error}</p>
                ) : (
                    <table className="booking-table">
                        <thead>
                            <tr>
                                <th>Booking Code</th>
                                <th>Customer</th>
                                <th>Room</th>
                                <th>Check In</th>
                                <th>Check Out</th>
                                <th>Guests</th>
                                <th>Total Price</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredBookings.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="table-message">
                                        No bookings found.
                                    </td>
                                </tr>
                            ) : (
                                filteredBookings.map((booking) => (
                                    <tr key={booking.booking_id}>
                                        <td>{booking.booking_code}</td>

                                        <td>
                                            <strong>{booking.full_name}</strong>
                                            <small className="customer-email">
                                                {booking.email}
                                            </small>
                                        </td>

                                        <td>
                                            {booking.room_number} - {booking.type_name}
                                        </td>

                                        <td>{formatDate(booking.check_in)}</td>
                                        <td>{formatDate(booking.check_out)}</td>

                                        <td>{booking.guests}</td>

                                        <td>฿{formatPrice(booking.total_price)}</td>

                                        <td>
                                            <span className={`status-badge ${booking.status}`}>
                                                {booking.status}
                                            </span>
                                        </td>

                                        <td>
                                            <select
                                                className="status-select"
                                                value={booking.status}
                                                onChange={(e) =>
                                                    updateBookingStatus(
                                                        booking.booking_id,
                                                        e.target.value
                                                    )
                                                }
                                                disabled={
                                                    booking.status === 'cancelled' ||
                                                    booking.status === 'completed'
                                                }
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="confirmed">Confirmed</option>
                                                <option value="cancelled">Cancelled</option>
                                                <option value="completed">Completed</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default Bookings;

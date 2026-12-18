
import { useEffect, useState } from 'react';
import {
    CalendarDays,
    Clock,
    CheckCircle,
    Wallet,
    BedDouble,
    Wrench
} from 'lucide-react';
import api from '../services/api';

function Dashboard() {
    const [stats, setStats] = useState(null);
    const [recentBookings, setRecentBookings] = useState([]);
    const [bookingTrends, setBookingTrends] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                setError('');

                const [statsRes, bookingsRes, trendsRes] =
                    await Promise.all([
                        api.get('/admin/dashboard/stats'),
                        api.get('/admin/dashboard/recent-bookings'),
                        api.get('/admin/dashboard/booking-trends')
                    ]);

                setStats(statsRes.data.dashboard);
                setRecentBookings(bookingsRes.data.bookings);
                setBookingTrends(trendsRes.data.statistics);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load dashboard data.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const formatCurrency = (amount) => {
        return Number(amount || 0).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    if (loading) {
        return <div className="dashboard-content">Loading dashboard...</div>;
    }

    if (error) {
        return <div className="dashboard-content">
            <p className="dashboard-error">{error}</p>
        </div>;
    }

    if (!stats) {
        return <div className="dashboard-content">No dashboard data available.</div>;
    }

    const cards = [
        {
            title: 'Total Bookings',
            value: stats.bookings.total_bookings,
            icon: CalendarDays,
            color: 'blue'
        },
        {
            title: 'Pending Bookings',
            value: stats.bookings.pending_bookings,
            icon: Clock,
            color: 'orange'
        },
        {
            title: 'Confirmed Bookings',
            value: stats.bookings.confirmed_bookings,
            icon: CheckCircle,
            color: 'green'
        },
        {
            title: 'Total Revenue',
            value: `฿${formatCurrency(stats.revenue.total_revenue)}`,
            icon: Wallet,
            color: 'purple'
        },
        {
            title: 'Available Rooms',
            value: stats.rooms.available_rooms,
            icon: BedDouble,
            color: 'blue'
        },
        {
            title: 'Maintenance Rooms',
            value: stats.rooms.maintenance_rooms,
            icon: Wrench,
            color: 'orange'
        }
    ];

    const maxBookings = Math.max(
        ...bookingTrends.map(item => Number(item.total_bookings)),
        1
    );

    return (
        <div className="dashboard-content">
            <div className="page-header">
                <div>
                    <h1>Dashboard</h1>
                    <p>Overview of your hotel booking system.</p>
                </div>
            </div>

            <div className="dashboard-stats">
                {cards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div className="stat-card" key={card.title}>
                            <div className={`stat-icon ${card.color}`}>
                                <Icon size={23} />
                            </div>

                            <div>
                                <p>{card.title}</p>
                                <h2>{card.value}</h2>
                            </div>
                        </div>
                    );
                })}
            </div>

            <section className="dashboard-section">
                <h2>Booking Trends</h2>
                <p className="section-description">
                    Number of bookings in the last 7 days
                </p>

                <div className="trend-chart">
                    {bookingTrends.map((item) => {
                        const count = Number(item.total_bookings);
                        const height = (count / maxBookings) * 150;

                        return (
                            <div className="trend-item" key={item.booking_date}>
                                <span className="trend-count">{count}</span>

                                <div className="trend-bar-area">
                                    <div
                                        className="trend-bar"
                                        style={{
                                            height: `${Math.max(height, 4)}px`
                                        }}
                                    />
                                </div>

                                <span className="trend-date">
                                    {new Date(item.booking_date).toLocaleDateString(
                                        'en-GB',
                                        { day: '2-digit', month: 'short' }
                                    )}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </section>

            <section className="dashboard-section">
                <h2>Recent Bookings</h2>

                <div className="table-wrapper">
                    <table className="booking-table">
                        <thead>
                            <tr>
                                <th>Booking Code</th>
                                <th>Customer</th>
                                <th>Room</th>
                                <th>Check In</th>
                                <th>Check Out</th>
                                <th>Total Price</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {recentBookings.length === 0 ? (
                                <tr>
                                    <td colSpan="7">No bookings found.</td>
                                </tr>
                            ) : (
                                recentBookings.map((booking) => (
                                    <tr key={booking.booking_id}>
                                        <td>{booking.booking_code}</td>
                                        <td>{booking.customer_name}</td>
                                        <td>
                                            {booking.room_number} - {booking.room_type}
                                        </td>
                                        <td>{formatDate(booking.check_in)}</td>
                                        <td>{formatDate(booking.check_out)}</td>
                                        <td>฿{formatCurrency(booking.total_price)}</td>
                                        <td>
                                            <span className={`status-badge ${booking.status}`}>
                                                {booking.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

export default Dashboard;

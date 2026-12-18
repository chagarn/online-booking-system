
import { Link } from 'react-router-dom';
import { Search, CalendarDays, Hotel } from 'lucide-react';

function CustomerDashboard() {
    return (
        <div className="customer-dashboard">
            <section className="customer-hero">
                <h1>Welcome to Online Booking</h1>
                <p>
                    Find your perfect room and enjoy a comfortable stay.
                </p>

                <Link to="/customer/rooms" className="customer-primary-button">
                    <Search size={18} />
                    Explore Rooms
                </Link>
            </section>

            <section className="customer-features">
                <div className="customer-feature-card">
                    <Hotel size={28} />
                    <h3>Find Your Room</h3>
                    <p>Explore our available rooms and choose the one you like.</p>
                </div>

                <div className="customer-feature-card">
                    <CalendarDays size={28} />
                    <h3>Manage Bookings</h3>
                    <p>View and manage your room reservations.</p>
                </div>
            </section>
        </div>
    );
}

export default CustomerDashboard;

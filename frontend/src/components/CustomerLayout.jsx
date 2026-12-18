
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Hotel, CalendarDays } from 'lucide-react';

function CustomerLayout() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className="customer-layout">
            <header className="customer-header">
                <Link to="/customer" className="customer-brand">
                    <Hotel size={24} />
                    <span>Online Booking</span>
                </Link>

                <nav className="customer-nav">
                    <Link to="/customer">Home</Link>
                    <Link to="/customer/bookings"><CalendarDays size={16} />My Bookings</Link>
                    <Link to="/customer/payment-history">Payment History</Link>
                </nav>

                <div className="customer-user">
                    <span>{user.full_name || user.email}</span>
                    <button onClick={handleLogout}>
                        <LogOut size={16} />
                        Logout
                    </button>
                </div>
            </header>

            <main className="customer-main">
                <Outlet />
            </main>
        </div>
    );
}

export default CustomerLayout;

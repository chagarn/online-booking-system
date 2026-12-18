import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    CalendarDays,
    LogOut,
    Hotel,
    Users,
    BedDouble
} from 'lucide-react';

function Sidebar() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const menuItems = [
        {
            name: 'Dashboard',
            path: '/dashboard',
            icon: LayoutDashboard
        },
        {
            name: 'Bookings',
            path: '/bookings',
            icon: CalendarDays
        },
        {
            name: 'Rooms',
            path: '/rooms',
            icon: BedDouble
        },
        {
            name: 'Room Types',
            path: '/room-types',
            icon: Hotel
        },
        {
            name: 'Users',
            path: '/users',
            icon: Users
        }
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <Hotel size={28} />
                <h2>Booking Admin</h2>
            </div>

            <div className="sidebar-user">
                <div className="user-avatar">
                    {user.full_name?.charAt(0) || 'A'}
                </div>

                <div>
                    <h4>{user.full_name || user.email}</h4>
                    <p>{user.role || 'User'}</p>
                </div>
            </div>

            <nav className="sidebar-menu">
                <p className="menu-label">MAIN MENU</p>

                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                isActive ? 'menu-item active' : 'menu-item'
                            }
                        >
                            <Icon size={19} />
                            <span>{item.name}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <button className="sidebar-logout" onClick={handleLogout}>
                <LogOut size={19} />
                <span>Logout</span>
            </button>
        </aside>
    );
}

export default Sidebar;
import { Routes, Route, Navigate } from 'react-router-dom';

import PaymentHistory from './pages/PaymentHistory';
import Payment from './pages/Payment';
import MyBookings from './pages/MyBookings';
import BookingForm from './pages/BookingForm';
import RoomDetails from './pages/RoomDetails';
import CustomerRooms from './pages/CustomerRooms';
import CustomerLayout from './components/CustomerLayout';
import CustomerDashboard from './pages/CustomerDashboard';
import Users from './pages/Users';
import RoomTypes from './pages/RoomTypes';
import Rooms from './pages/Rooms';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Bookings from './pages/Bookings';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';


import './App.css';

function App() {
    return (
        <Routes>  
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route element={<AppLayout />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/bookings" element={<Bookings />} />
                    <Route path="/rooms" element={<Rooms />} />
                    <Route path="/room-types" element={<RoomTypes />} />
                    <Route path="/users" element={<Users />} />
                </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
                <Route element={<CustomerLayout />}>
                    <Route path="/customer" element={<CustomerDashboard />} />
                    <Route path="/customer/rooms" element={<CustomerRooms />} />
                    <Route path="/customer/rooms/:roomId" element={<RoomDetails />} />
                    <Route path="/customer/rooms/:roomId/book" element={<BookingForm />} />
                    <Route path="/customer/bookings"element={<MyBookings />}/>
                    <Route path="/customer/payment/:bookingId"element={<Payment />}/>
                    <Route path="/customer/payment-history"element={<PaymentHistory />}/>
                </Route>
            </Route>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

export default App;
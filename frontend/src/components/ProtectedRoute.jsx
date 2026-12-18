
import { Navigate, Outlet } from 'react-router-dom';

function ProtectedRoute({ allowedRoles }) {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    // ตรวจสอบว่ามี Token หรือไม่
    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    // ตรวจสอบ Role ของผู้ใช้งาน
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;

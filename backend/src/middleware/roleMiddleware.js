
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {

        // ตรวจสอบว่ามีข้อมูล User หรือไม่
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        // ตรวจสอบสิทธิ์ของ User
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'You do not have permission to access this resource'
            });
        }

        // มีสิทธิ์ ให้ทำงานต่อ
        next();
    };
};

module.exports = authorizeRoles;

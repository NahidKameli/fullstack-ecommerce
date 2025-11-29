import User from '../models/User.js';

// بررسی نقش ادمین
export const requireAdmin = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user || user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'دسترسی غیرمجاز. فقط ادمین‌ها می‌توانند این عملیات را انجام دهند'
            });
        }

        next();
    } catch (error) {
        console.error('Admin role check error:', error);
        res.status(500).json({
            success: false,
            message: 'خطا در بررسی نقش کاربر'
        });
    }
};

import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const isDev = process.env.NODE_ENV === 'development';

export const protect = async (req, res, next) => {
  try {
    let token;

    // ✅ اول Cookie رو چک کن
    if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
      if (isDev) console.log('🍪 Token from Cookie');
    }
    // ✅ بعد Header رو با Regex دقیق چک کن
    else if (req.headers.authorization) {
      const match = req.headers.authorization.match(/^Bearer\s+(\S+)$/);
      if (match) {
        token = match[1];
        if (isDev) console.log('📝 Token from Header');
      }
    }

    // ❌ اگه توکن نبود
    if (!token) {
      if (isDev) console.log('❌ No token found');
      return res.status(401).json({ 
        success: false,
        message: 'دسترسی غیرمجاز - لطفا وارد شوید' 
      });
    }

    // ✅ Verify token با الگوریتم مشخص
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: [process.env.JWT_ALGORITHM || 'HS256']
    });
    
    const userId = decoded.userId || decoded.id;
    
    if (isDev) {
      console.log('✅ Token decoded:', { userId, role: decoded.role });
    }

    // ✅ پیدا کردن user از دیتابیس
    const user = await User.findById(userId).select('-password');

    if (!user) {
      if (isDev) console.log('❌ User not found for ID:', userId);
      return res.status(401).json({ 
        success: false,
        message: 'کاربر یافت نشد' 
      });
    }

    // 🔴 چک کردن وضعیت حساب (بهبود یافته)
    if (user.isBlocked) {
      return res.status(403).json({ 
        success: false,
        message: user.blockedReason || 'حساب کاربری شما مسدود شده است'
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({ 
        success: false,
        message: 'حساب کاربری شما غیرفعال است' 
      });
    }

    // ✅ ست کردن user در req
    req.user = user;
    req.userId = user._id;

    if (isDev) {
      console.log('✅ Authenticated:', user.email || user.mobile, user.role);
    }
    
    next();

  } catch (error) {
    if (isDev) console.error('❌ Auth error:', error.message);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false,
        message: 'توکن منقضی شده است' 
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false,
        message: 'توکن نامعتبر است' 
      });
    }
    
    return res.status(500).json({ 
      success: false,
      message: 'خطا در احراز هویت' 
    });
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    } else if (req.headers.authorization) {
      const match = req.headers.authorization.match(/^Bearer\s+(\S+)$/);
      if (match) token = match[1];
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: [process.env.JWT_ALGORITHM || 'HS256']
      });
      const userId = decoded.userId || decoded.id;
      const user = await User.findById(userId).select('-password');
      
      // فقط اگه user فعال بود، ست کن
      if (user && !user.isBlocked && user.isActive !== false) {
        req.user = user;
        if (isDev) console.log('🔓 Optional auth succeeded:', user.email);
      }
    }
  } catch (error) {
    if (isDev) console.log('🔓 Optional auth failed:', error.message);
  }
  
  next();
};

export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    if (isDev) {
      console.log('✅ Admin verified:', req.user.email || req.user.mobile);
    }
    next();
  } else {
    if (isDev) {
      console.log('❌ Not admin:', req.user?.email || req.user?.mobile);
    }
    res.status(403).json({ 
      success: false,
      message: 'دسترسی مدیر لازم است' 
    });
  }
};

export const requireVerified = (req, res, next) => {
  if (req.user && req.user.isVerified) {
    next();
  } else {
    res.status(403).json({ 
      success: false,
      message: 'لطفاً ابتدا حساب کاربری خود را تایید کنید' 
    });
  }
};

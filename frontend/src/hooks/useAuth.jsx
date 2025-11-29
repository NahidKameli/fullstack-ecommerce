// frontend/src/hooks/useAuth.jsx
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ logout رو با useCallback تعریف کن (قبل از useEffect)
  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setUser(null);
      window.location.href = '/login';
    }
  }, []);

  // ✅ checkAuth هم با useCallback
  const checkAuth = useCallback(async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data.user);
    } catch (error) {
      console.log('No active session');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ حالا می‌تونی logout رو توی useEffect استفاده کنی
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // ✅ خروج خودکار پس از 15 دقیقه
  useEffect(() => {
    if (!user) return;

    let inactivityTimer;

    const resetTimer = () => {
      clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(() => {
        console.log('⏳ 15 دقیقه غیر‌فعال. خروج...');
        logout();
      }, 15 * 60 * 1000);
    };

    const events = ['mousemove', 'click', 'keypress', 'scroll', 'touchstart'];

    events.forEach((event) => window.addEventListener(event, resetTimer));
    resetTimer();

    return () => {
      events.forEach((event) => window.removeEventListener(event, resetTimer));
      clearTimeout(inactivityTimer);
    };
  }, [user, logout]);

  const login = async (contact, password) => {
    try {
      console.log('📤 Login attempt:', contact);

      const response = await api.post('/auth/login', {
        identifier: contact,
        password
      });

      console.log('✅ Login Success:', response.data);
      setUser(response.data.user);

      return {
        success: true,
        user: response.data.user
      };
    } catch (error) {
      console.error('❌ Login error:', error.response?.data);

      return {
        success: false,
        message: error.response?.data?.message || 'خطا در ورود'
      };
    }
  };

  const sendOtp = async (contact) => {
    try {
      console.log('📤 Sending OTP to:', contact);

      const response = await api.post('/auth/send-otp', { contact });

      console.log('✅ OTP Sent:', response.data);

      return {
        success: true,
        message: response.data.message || 'کد تأیید ارسال شد'
      };
    } catch (error) {
      console.error('❌ Send OTP error:', error.response?.data);

      return {
        success: false,
        message: error.response?.data?.message || 'خطا در ارسال کد تأیید'
      };
    }
  };

  const verifyOtp = async (contact, otp, name, password) => {
    try {
      console.log('📤 Verifying OTP:', { contact, otp, name });

      const response = await api.post('/auth/verify-otp', {
        contact,
        otp,
        name,
        password
      });

      console.log('✅ OTP Verified & Registered:', response.data);
      setUser(response.data.user);

      return {
        success: true,
        user: response.data.user
      };
    } catch (error) {
      console.error('❌ Verify OTP error:', error.response?.data);

      return {
        success: false,
        message: error.response?.data?.message || 'کد تأیید نامعتبر است'
      };
    }
  };

  const value = {
    user,
    loading,
    login,
    sendOtp,
    verifyOtp,
    logout,
    checkAuth,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

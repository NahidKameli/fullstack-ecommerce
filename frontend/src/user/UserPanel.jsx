import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import api from "../utils/api";
import { FaShoppingCart, FaHistory, FaCheckCircle } from "react-icons/fa";
import ProfileSection from "./ProfileSection";
import PurchasedSection from "./PurchasedSection";

function UserPanel() {
  const navigate = useNavigate();
  const { isAuthenticated, user, checkAuth } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/users/stats');
        console.log('📊 Stats received:', data);
        setStats(data.stats);
      } catch (error) {
        console.error('❌ خطا در دریافت آمار:', error);
        setStats({
          totalPurchases: 0,
          totalSpent: 0,
          totalCourses: 0,
          totalSubliminals: 0,
          totalEvents: 0
        });
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchStats();
    }
  }, [isAuthenticated]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-6xl">

        {/* 🎯 هدر */}
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 mb-2">
            پنل کاربری
          </h1>
          <p className="text-gray-700 text-xl md:text-2xl">
            {user?.name || "کاربر عزیز"} به پنل کاربری خود خوش آمدید
          </p>
        </div>

        {/* 📊 آمار کاربر */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border-t-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-700 text-xl md:text-2xl mb-1">تعداد خریدها</p>
                  <p className="text-3xl font-bold text-blue-500">
                    {stats.totalPurchases || 0}
                  </p>
                </div>
                <FaShoppingCart className="text-4xl text-blue-500 opacity-20" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border-t-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-xl md:text-2xl mb-1">مجموع خرید</p>
                  <p className="text-2xl font-bold text-green-700">
                    {(stats.totalSpent || 0).toLocaleString('fa-IR')} تومان
                  </p>
                </div>
                <FaHistory className="text-4xl text-green-500 opacity-20" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border-t-4 border-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-xl md:text-2xl mb-1">دوره‌های فعال</p>
                  <p className="text-3xl font-bold text-purple-500">
                    {stats.totalCourses || 0}
                  </p>
                </div>
                <FaCheckCircle className="text-4xl text-purple-500 opacity-20" />
              </div>
            </div>
          </div>
        )}

        <ProfileSection user={user} checkAuth={checkAuth} />

        <PurchasedSection />
        
      </div>
    </div>
  );
}

export default UserPanel;

import React, { useState, useEffect } from 'react';
import api from '../utils/api'; // ✅ اضافه کن

function AdminOverview() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0,
    totalTransactions: 0,
    totalArticles: 0,
    totalEvents: 0,
    totalSubliminals: 0,
    totalContacts: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('📊 Fetching admin stats...');

      // ✅ همه APIها با api instance و مسیرهای admin
      const [
        usersRes,
        coursesRes,
        articlesRes,
        eventsRes,
        subliminalsRes,
        transactionsRes,
        contactsRes
      ] = await Promise.all([
        api.get('/admin/users?all=true').catch(err => ({ data: [] })),
        api.get('/admin/courses?all=true').catch(err => ({ data: [] })),
        api.get('/admin/articles?all=true').catch(err => ({ data: [] })),
        api.get('/admin/events?all=true').catch(err => ({ data: [] })),
        api.get('/admin/subliminals?all=true').catch(err => ({ data: [] })), // ✅
        api.get('/admin/transactions?all=true').catch(err => ({ data: [] })),
        api.get('/admin/contacts?all=true').catch(err => ({ data: [] }))
      ]);

      console.log('📊 Responses:', {
        users: usersRes.data,
        courses: coursesRes.data,
        articles: articlesRes.data,
        events: eventsRes.data,
        subliminals: subliminalsRes.data,
        transactions: transactionsRes.data,
        contacts: contactsRes.data
      });

      // ✅ پشتیبانی از ساختارهای مختلف response
      const getCount = (response) => {
        if (!response?.data) return 0;

        // اگر آرایه باشه
        if (Array.isArray(response.data)) {
          return response.data.length;
        }

        // اگر شیء با data باشه
        if (response.data.data && Array.isArray(response.data.data)) {
          return response.data.data.length;
        }

        // اگر total داشته باشه
        if (response.data.total !== undefined) {
          return response.data.total;
        }

        return 0;
      };

      setStats({
        totalUsers: getCount(usersRes),
        totalCourses: getCount(coursesRes),
        totalArticles: getCount(articlesRes),
        totalEvents: getCount(eventsRes),
        totalSubliminals: getCount(subliminalsRes),
        totalTransactions: getCount(transactionsRes),
        totalContacts: getCount(contactsRes)
      });

      console.log('✅ Stats updated successfully');

    } catch (error) {
      console.error('❌ Error fetching stats:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">در حال بارگذاری آمار...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-600 text-lg mb-4">❌ خطا در دریافت آمار</p>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={fetchStats}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6 stats-card">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
        {/* کاربران */}
        <div className="bg-blue-100 p-4 rounded-lg shadow hover:shadow-lg transition">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">کاربران</h3>
          <p className="text-2xl font-bold text-blue-600">{stats.totalUsers}</p>
        </div>

        {/* دوره‌ها */}
        <div className="bg-green-100 p-4 rounded-lg shadow hover:shadow-lg transition">
          <h3 className="text-lg font-semibold text-green-800 mb-2">دوره‌ها</h3>
          <p className="text-2xl font-bold text-green-600">{stats.totalCourses}</p>
        </div>

        {/* سابلیمینال‌ها */}
        <div className="bg-yellow-100 p-4 rounded-lg shadow hover:shadow-lg transition">
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">سابلیمینال‌ها</h3>
          <p className="text-2xl font-bold text-yellow-600">{stats.totalSubliminals}</p>
        </div>

        {/* مقالات */}
        <div className="bg-indigo-100 p-4 rounded-lg shadow hover:shadow-lg transition">
          <h3 className="text-lg font-semibold text-indigo-800 mb-2">مقالات</h3>
          <p className="text-2xl font-bold text-indigo-600">{stats.totalArticles}</p>
        </div>

        {/* رویدادها */}
        <div className="bg-pink-100 p-4 rounded-lg shadow hover:shadow-lg transition">
          <h3 className="text-lg font-semibold text-pink-800 mb-2">رویدادها</h3>
          <p className="text-2xl font-bold text-pink-600">{stats.totalEvents}</p>
        </div>

        {/* تراکنش‌ها */}
        <div className="bg-red-100 p-4 rounded-lg shadow hover:shadow-lg transition">
          <h3 className="text-lg font-semibold text-red-800 mb-2">تراکنش‌ها</h3>
          <p className="text-2xl font-bold text-red-600">{stats.totalTransactions}</p>
        </div>

        {/* کامنت‌ها */}
        <div className="bg-purple-100 p-4 rounded-lg shadow hover:shadow-lg transition">
          <h3 className="text-lg font-semibold text-purple-800 mb-2">پیام‌ها</h3>
          <p className="text-2xl font-bold text-purple-600">{stats.totalContacts}</p>
        </div>

      </div>

      {/* دکمه رفرش */}
      <div className="text-center mt-6">
        <button
          onClick={fetchStats}
          className="bg-blue-600 text-white text-xl px-6 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          🔄 به‌روزرسانی آمار
        </button>
      </div>
    </div>
  );
}

export default AdminOverview;

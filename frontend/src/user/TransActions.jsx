// frontend/src/pages/TransActions.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import api from "../utils/api";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaArrowLeft,
  FaShoppingCart,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaBan,
  FaBook,
  FaMusic,
  FaCalendar
} from "react-icons/fa";

function TransActions() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchTransactions();
  }, [isAuthenticated, navigate]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      console.log('📡 Fetching transactions...');
      const response = await api.get('/transactions');
      console.log('✅ Transactions:', response.data);
      setTransactions(response.data);
    } catch (error) {
      console.error("❌ Error fetching transactions:", error);
      setError(error.response?.data?.message || "خطا در دریافت تراکنش‌ها");
    } finally {
      setLoading(false);
    }
  };

  // 🎨 آیکون بر اساس نوع
  const getItemIcon = (type) => {
    switch (type) {
      case 'course':
        return <FaBook className="text-blue-500" />;
      case 'subliminal':
        return <FaMusic className="text-purple-500" />;
      case 'event':
        return <FaCalendar className="text-green-500" />;
      default:
        return <FaShoppingCart className="text-gray-500" />;
    }
  };

  // 🎨 برچسب نوع محصول
  const getItemLabel = (type) => {
    switch (type) {
      case 'course':
        return 'دوره';
      case 'subliminal':
        return 'سابلیمینال';
      case 'event':
        return 'رویداد';
      default:
        return 'محصول';
    }
  };

  // 🎨 مپ کردن status به فارسی
  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: {
        bg: "bg-green-100",
        text: "text-green-700",
        border: "border-green-300",
        icon: <FaCheckCircle />,
        label: "موفق"
      },
      failed: {
        bg: "bg-red-100",
        text: "text-red-700",
        border: "border-red-300",
        icon: <FaTimesCircle />,
        label: "ناموفق"
      },
      pending: {
        bg: "bg-yellow-100",
        text: "text-yellow-700",
        border: "border-yellow-300",
        icon: <FaClock />,
        label: "در انتظار"
      },
      cancelled: {
        bg: "bg-gray-50",
        text: "text-gray-700",
        border: "border-gray-300",
        icon: <FaBan />,
        label: "لغو شده"
      }
    };

    const config = statusConfig[status] || statusConfig.pending;

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-lg font-semibold border ${config.bg} ${config.text} ${config.border}`}>
        {config.icon} {config.label}
      </span>
    );
  };

  // 🎨 فرمت تاریخ
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // 📊 محاسبه آمار
  const stats = {
    total: transactions.length,
    completed: transactions.filter(t => t.status === 'completed').length,
    failed: transactions.filter(t => t.status === 'failed' || t.status === 'cancelled').length, 
    pending: transactions.filter(t => t.status === 'pending').length
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-6xl">

        {/* 🎯 هدر */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 mb-2">
              تراکنش‌های من
            </h1>
            <p className="text-gray-700 text-2xl">تاریخچه خریدها و پرداخت‌های شما</p>
          </div>
          <button
            onClick={() => navigate('/userPanel')}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-xl"
          >
            <FaArrowLeft /> بازگشت
          </button>
        </div>

        {/* ❌ خطا */}
        {error && (
          <div className="bg-red-100 border border-red-300 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* 📊 آمار تراکنش‌ها */}
        {transactions.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

            {/* کل تراکنش‌ها */}
            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border-t-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-xl mb-1">کل تراکنش‌ها</p>
                  <p className="text-3xl font-bold text-blue-500">{stats.total}</p>
                </div>
                <FaShoppingCart className="text-4xl text-blue-500 opacity-20" />
              </div>
            </div>

            {/* تراکنش موفق */}
            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border-t-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-xl mb-1">موفق</p>
                  <p className="text-3xl font-bold text-green-700">{stats.completed}</p>
                </div>
                <FaCheckCircle className="text-4xl text-green-500 opacity-20" />
              </div>
            </div>

            {/* تراکنش ناموفق */}
            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border-t-4 border-red-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-xl mb-1">ناموفق</p>
                  <p className="text-3xl font-bold text-red-700">{stats.failed}</p>
                </div>
                <FaTimesCircle className="text-4xl text-red-500 opacity-20" />
              </div>
            </div>

            {/* در انتظار */}
            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border-t-4 border-yellow-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-xl mb-1">در انتظار</p>
                  <p className="text-3xl font-bold text-yellow-700">{stats.pending}</p>
                </div>
                <FaClock className="text-4xl text-yellow-500 opacity-20" />
              </div>
            </div>

          </div>
        )}

        {/* 📋 لیست تراکنش‌ها */}
        {transactions.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl shadow-lg text-center">
            <FaShoppingCart className="text-6xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-700 mb-2">هیچ تراکنشی یافت نشد</h3>
            <p className="text-gray-500 mb-6 text-2xl">شما هنوز هیچ خریدی انجام نداده‌اید</p>
            <button
              onClick={() => navigate('/coursePage')}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xl px-6 py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition"
            >
              مشاهده دوره‌ها
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => {
              const finalAmount = transaction.finalAmount || transaction.amount || 0;
              const discount = transaction.discount || 0;

              return (
                <div
                  key={transaction._id}
                  className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border-r-4 border-blue-500"
                >
                  <div className="flex flex-col gap-4">

                    {/* ردیف اول: عنوان و وضعیت */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-2xl font-bold text-gray-800">
                          {transaction.description || 'خرید محصول'}
                        </h3>
                        {getStatusBadge(transaction.status)}
                      </div>

                      {/* مبلغ */}
                      <div className="text-left">
                        <div className="flex items-center gap-2 text-2xl font-bold text-blue-500">
                          <FaMoneyBillWave />
                          {finalAmount.toLocaleString('fa-IR')}
                          <span className="text-xl text-gray-700">تومان</span>
                        </div>
                        {discount > 0 && (
                          <p className="text-xl text-green-600 mt-1">
                            تخفیف: {discount.toLocaleString('fa-IR')} تومان
                          </p>
                        )}
                      </div>
                    </div>

                    {/* ردیف دوم: تاریخ و کد پیگیری */}
                    <div className="flex flex-wrap gap-4 text-xl text-gray-700">
                      <span className="flex items-center gap-1">
                        <FaCalendarAlt className="text-blue-500" />
                        {formatDate(transaction.createdAt)}
                      </span>
                      {transaction.refId && (
                        <span className="text-xl bg-blue-100 px-3 py-1 rounded border border-blue-200">
                          کد پیگیری: {transaction.refId}
                        </span>
                      )}
                    </div>

                    {/* ✅ ردیف سوم: لیست آیتم‌های خریداری شده */}
                    {transaction.items && transaction.items.length > 0 && (
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <p className="text-xl font-semibold text-gray-700 mb-3">
                          آیتم‌های خریداری شده:
                        </p>
                        <div className="space-y-2">
                          {transaction.items.map((item, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200 hover:shadow-md transition"
                            >
                              <div className="flex items-center gap-3">
                                {getItemIcon(item.type)}
                                <div>
                                  <p className="text-xl font-medium text-gray-800">
                                    {item.title || 'نامشخص'}
                                  </p>
                                  <p className="text-lg text-gray-500">
                                    {getItemLabel(item.type)}
                                  </p>
                                </div>
                              </div>
                              <p className="text-xl font-semibold text-blue-500">
                                {(item.price || 0).toLocaleString('fa-IR')} تومان
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default TransActions;

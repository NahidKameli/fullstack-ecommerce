import React, { useState, useEffect } from "react";
import api from "../utils/api";
import { FaTelegramPlane, FaShoppingBag, FaChevronDown, FaChevronUp, FaExclamationTriangle } from "react-icons/fa";

function PurchasedSection() {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isExpanded, setIsExpanded] = useState(true);
  const [showEventNotice, setShowEventNotice] = useState(false);

  useEffect(() => {
    fetchPurchases();
  }, []);

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      const response = await api.get('/users/purchases');
      console.log('✅ Purchases loaded:', response.data);
      console.log('📦 First item:', response.data.purchases[0]?.items[0]);
      setPurchases(response.data.purchases || []);

      // ✅ چک کنیم آیا Event خریده؟
      const hasEventPurchase = response.data.purchases?.some(purchase =>
        purchase.items?.some(item => item.type === 'event')
      );

      if (hasEventPurchase) {
        setShowEventNotice(true);
      }

      setError(null);
    } catch (err) {
      console.error('❌ Error loading purchases:', err);
      setError(err.response?.data?.message || 'خطا در بارگذاری خریدها');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-xl mb-8">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">در حال بارگذاری خریدها...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-xl mb-8">
        <div className="text-center py-8 text-red-600">
          <p>❌ {error}</p>
          <button
            onClick={fetchPurchases}
            className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            تلاش مجدد
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-2xl shadow-xl mb-8">
      {/* ⚠️ پیام اطلاع‌رسانی برای Event ها */}
      {showEventNotice && (
        <div className="mb-6 bg-gradient-to-r from-yellow-50 to-orange-50 border-r-4 border-yellow-400 p-5 rounded-xl shadow-md">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <FaExclamationTriangle className="text-yellow-500 text-2xl" />
                <h3 className="text-xl md:text-2xl font-bold text-black">
                  اطلاعیه مهم برای شرکت‌کنندگان دورهمی
                </h3>
              </div>
              <p className="text-black text-xl md:text-2xl mb-4 leading-relaxed">
                لطفاً برای تکمیل ثبت‌نام در دورهمی، مدارک زیر را به پشتیبانی تلگرام ارسال کنید:
              </p>
              <ul className="text-xl md:text-2xl mb-4 mr-6 space-y-2">
                <li className="text-black">• عکس کارت ملی</li>
                <li className="text-black">• عکس سلفی (حال حاضر)</li>
                <li className="text-black">• نام و نام خانوادگی</li>
                <li className="text-black">• شماره تماس</li>
              </ul>
              <a
                href="https://t.me/Faraa4444"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-5 py-3 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all text-xl font-medium shadow-md hover:shadow-lg"
              >
                <FaTelegramPlane className="text-xl" />
                ارسال به پشتیبانی تلگرام
              </a>
            </div>
            <button
              onClick={() => setShowEventNotice(false)}
              className="text-gray-400 hover:text-gray-600 text-2xl font-bold ml-2"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* 🎯 هدر با دکمه باز/بسته */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between cursor-pointer group mb-6"
      >
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-3">
          <FaShoppingBag className="text-blue-700" />
          محتوای خریداری‌شده
          <span className="text-lg md:text-xl font-normal text-gray-500">
            ({purchases.length} تراکنش)
          </span>
        </h2>

        <button className="text-3xl text-blue-600 hover:text-blue-700 transition-transform duration-300 transform group-hover:scale-110">
          {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
        </button>
      </div>

      {/* 🛍️ محتوای Accordion */}
      {isExpanded && (
        <>
          {purchases.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">🛒</div>
              <p className="text-gray-500 text-xl">
                هنوز هیچ محصولی خریداری نکرده‌اید
              </p>
            </div>
          ) : (
            <div className="space-y-4 animate-fadeIn">
              {purchases.map((purchase) => (
                <div
                  key={purchase.transactionId}
                  className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300"
                >
                  {/* 📅 اطلاعات تراکنش */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-6 bg-gradient-to-r from-blue-50 to-indigo-50">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div>
                          <p className="text-xl md:text-2xl text-black">تاریخ خرید</p>
                          <p className="font-semibold text-black text-xl md:text-2xl">
                            {new Date(purchase.date).toLocaleDateString('fa-IR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                      <p className="text-lg md:text-xl text-black">
                        🛒 {purchase.items.length} محصول
                      </p>
                    </div>

                    <div className="mt-2 sm:mt-0 text-left">
                      <p className="text-xl md:text-2xl text-black">مبلغ پرداختی</p>
                      <p className="text-2xl font-bold text-green-600">
                        {purchase.amount?.toLocaleString('fa-IR') || '۰'} تومان
                      </p>
                    </div>
                  </div>

                  {/* 📦 لیست محصولات */}
                  <div className="p-6 bg-white border-t border-gray-200">
                    <div className="space-y-3">
                      {purchase.items.map((item, idx) => {
                        console.log(`📌 Item ${idx}:`, item.title, 'Link:', item.telegramLink);

                        return (
                          <div
                            key={idx}
                            className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-gradient-to-r from-gray-50 to-blue-50 p-4 rounded-lg border border-gray-200 hover:border-blue-300 transition-all"
                          >
                            <div className="flex-1 mb-3 sm:mb-0">
                              <div className="flex items-center gap-2 mb-2">
                                <span className={`px-2 py-1 rounded text-xl md:text-2xl font-semibold ${item.type === 'course' ? 'bg-blue-100 text-blue-700' :
                                  item.type === 'subliminal' ? 'bg-purple-100 text-purple-700' :
                                    'bg-green-100 text-green-700'
                                  }`}>
                                  {item.type === 'course' ? '📚 دوره' :
                                    item.type === 'subliminal' ? '🎵 سابلیمینال' :
                                      '🎉 دورهمی'}
                                </span>
                              </div>
                              <p className="font-semibold text-black text-xl md:text-2xl mb-1">
                                {item.title}
                              </p>
                              <p className="text-xl md:text-2xl text-black">
                                قیمت: {item.price?.toLocaleString('fa-IR') || '۰'} تومان
                              </p>
                            </div>

                            {/* 🔗 دکمه لینک تلگرام */}
                            {(() => {
                              // ✅ برای Course: آرایه links
                              if (item.type === 'course' && Array.isArray(item.links) && item.links.length > 0) {
                                return (
                                  <div className="flex flex-col gap-2">
                                    {item.links.map((link, linkIdx) => (
                                      <a
                                        key={linkIdx}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center gap-2 text-xl md:text-2xl font-medium shadow-md hover:shadow-lg whitespace-nowrap"
                                      >
                                        <FaTelegramPlane className="text-xl" />
                                        {link.title || `لینک ${linkIdx + 1}`}
                                      </a>
                                    ))}
                                  </div>
                                );
                              }

                              // ✅ برای Event و Subliminal: تک لینک
                              if (item.telegramLink) {
                                return (
                                  <a
                                    href={item.telegramLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center gap-2 text-xl md:text-2xl font-medium shadow-md hover:shadow-lg whitespace-nowrap"
                                  >
                                    <FaTelegramPlane className="text-xl" />
                                    دریافت از تلگرام
                                  </a>
                                );
                              }

                              // ⚠️ اگه لینکی نبود
                              return (
                                <div className="text-gray-400 text-lg md:text-xl bg-gray-100 px-4 py-2 rounded-lg">
                                  ⚠️ لینک موجود نیست
                                </div>
                              );
                            })()}

                          </div>
                        );
                      })}

                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default PurchasedSection;

import { useState, useEffect, useRef } from "react";
import { useAuth } from "../hooks/useAuth.jsx";
import api from "../utils/api.js";
import SubCard from "./SubCard.jsx";
import { io } from 'socket.io-client';

function Sub({ shopCount, setShopCount, itemCounts, setItemCounts, setModalData }) {
  const [subliminals, setSubliminals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isAuthenticated } = useAuth();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0); 
  const limit = 6;

  const socketRef = useRef(null); // ✅ ذخیره socket

  // ✅ 1. مدیریت pendingPurchase
  useEffect(() => {
    const pendingItem = JSON.parse(localStorage.getItem("pendingPurchase"));
    if (pendingItem && isAuthenticated) {
      const exists = shopCount.find(item => item.id === pendingItem.id);
      if (!exists) {
        setShopCount((prev) => [...prev, pendingItem]);
        setItemCounts((prev) => ({
          ...prev,
          [pendingItem.id]: (prev[pendingItem.id] || 0) + 1
        }));
      } else {
        setItemCounts((prev) => ({
          ...prev,
          [pendingItem.id]: (prev[pendingItem.id] || 0) + 1
        }));
      }
      localStorage.removeItem("pendingPurchase");
    }
  }, [isAuthenticated]);

  // ✅ 2. Socket.IO - فقط یکبار وصل بشه
  useEffect(() => {
    socketRef.current = io('http://localhost:5000', {
      transports: ['websocket'],
      reconnection: true
    });

    socketRef.current.on('connect', () => {
      console.log('✅ Socket connected (Sub)');
    });

    socketRef.current.on('dataUpdated', (data) => {
      console.log('📡 Received update (Sub):', data);
      if (data.type === 'subliminals') {
        // ✅ از ref استفاده کن تا currentPage همیشه آپدیت باشه
        fetchSubliminals(currentPage);
      }
    });

    // ✅ فقط وقتی کامپوننت unmount بشه disconnect کن
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []); // ✅ آرایه خالی = فقط یکبار

  // ✅ 3. تابع fetch
  const fetchSubliminals = async (page = 1) => {
    try {
      setLoading(true);
      const response = await api.get(`/subliminals?page=${page}&limit=${limit}`);
      setSubliminals(response.data.subliminals || []);
      setTotalPages(response.data.totalPages || 1);
      setTotalCount(response.data.total || 0);
      setCurrentPage(page);
    } catch (err) {
      console.error('❌ Error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ 4. Fetch اولیه
  useEffect(() => {
    fetchSubliminals(1);
  }, []);

  // ✅ 5. Sync Cart
  useEffect(() => {
    const syncCart = () => {
      const savedCart = JSON.parse(localStorage.getItem("cartItems")) || [];
      const savedCounts = JSON.parse(localStorage.getItem("itemCounts")) || {};
      setShopCount(savedCart);
      setItemCounts(savedCounts);
    };
    window.addEventListener("storage", syncCart);
    return () => window.removeEventListener("storage", syncCart);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] gap-6">
        <div className="relative">
          <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200"></div>
          <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-blue-600 absolute top-0"></div>
        </div>
        <p className="text-gray-600 text-2xl font-medium">در حال بارگذاری...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] gap-6 px-4">
        <div className="text-center">
          <p className="text-red-600 text-2xl font-bold mb-2">خطا در بارگذاری</p>
          <p className="text-gray-600 text-xl">{error}</p>
        </div>
        <button 
          onClick={() => fetchSubliminals(currentPage)}
          className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-xl"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  if (!subliminals.length) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] gap-6">
        <div className="text-8xl">🎵</div>
        <p className="text-gray-500 text-2xl">هنوز سابلیمینالی اضافه نشده</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="inline-block">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
            کالکشن سابلیمینال‌ها
          </h2>
          <div className="h-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"></div>
        </div>
        <p className="text-gray-600 text-2xl mt-4">
          مجموع {totalCount} سابلیمینال
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {subliminals.map((sub, index) => (
          <div
            key={sub._id}
            className="animate-fadeIn"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <SubCard
              sub={sub}
              shopCount={shopCount}
              setShopCount={setShopCount}
              itemCounts={itemCounts}
              setItemCounts={setItemCounts}
              isAuthenticated={isAuthenticated}
              setModalData={setModalData}
            />
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-12">
          <button
            onClick={() => fetchSubliminals(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className={`px-5 py-2 rounded-lg text-xl font-medium transition ${
              currentPage === 1 
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            قبلی
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => fetchSubliminals(page)}
              className={`px-4 py-2 rounded-lg text-xl font-medium transition ${
                page === currentPage
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => fetchSubliminals(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className={`px-5 py-2 rounded-lg text-xl font-medium transition ${
              currentPage === totalPages 
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            بعدی
          </button>
        </div>
      )}
    </div>
  );
}

export default Sub;

// frontend/src/pages/ShoppingCard.jsx
import { useState, useEffect } from "react";
import { IoTrashOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import api from "../utils/api";

const ShoppingCard = ({ shopCount, setShopCount, itemCounts, setItemCounts }) => {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifiedTotal, setVerifiedTotal] = useState(null); // ✅ قیمت واقعی از سرور
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  // ✅ محاسبه قیمت موقت (فقط برای نمایش)
  const tempTotal = shopCount.reduce((sum, item) => {
    const count = itemCounts[item.id] || 1;
    return sum + count * item.price;
  }, 0);

  // ✅ دریافت قیمت واقعی از بک‌اند
  useEffect(() => {
    const verifyCart = async () => {
      if (shopCount.length === 0) return;

      try {
        const items = shopCount.map((item) => ({
          id: item._id || item.id,
          itemType: item.type,
          quantity: itemCounts[item.id] || 1
        }));

        const response = await api.post("/payment/verify-cart", { items });
        setVerifiedTotal(response.data.total);
        
        // ✅ چک کردن اگه قیمت‌ها تغییر کرده
        if (Math.abs(response.data.total - tempTotal) > 10) {
          setError("⚠️ قیمت‌های محصولات تغییر کرده است. لطفاً صفحه را رفرش کنید.");
        }
      } catch (err) {
        console.error("❌ Cart verification error:", err);
      }
    };

    verifyCart();
  }, [shopCount, itemCounts]);

  // ✅ Sync با localStorage
  useEffect(() => {
    if (shopCount.length > 0 || Object.keys(itemCounts).length > 0) {
      localStorage.setItem("cartItems", JSON.stringify(shopCount));
      localStorage.setItem("itemCounts", JSON.stringify(itemCounts));
    } else {
      localStorage.removeItem("cartItems");
      localStorage.removeItem("itemCounts");
    }
  }, [shopCount, itemCounts]);

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '/assets/default-course.jpg';
    if (imagePath.startsWith('data:image') || imagePath.startsWith('http')) {
      return imagePath;
    }
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
    const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
    return `${baseUrl}${cleanPath}`;
  };

  const changeCount = (id, delta) => {
    const current = itemCounts[id] || 1;
    const newCount = Math.max(current + delta, 1);
    const updatedCounts = { ...itemCounts, [id]: newCount };

    setItemCounts(updatedCounts);
    localStorage.setItem("itemCounts", JSON.stringify(updatedCounts));
  };

  const removeItem = (id) => {
    const updatedCart = shopCount.filter((item) => item.id !== id);
    const newCounts = { ...itemCounts };
    delete newCounts[id];

    setShopCount(updatedCart);
    setItemCounts(newCounts);

    if (updatedCart.length === 0) {
      localStorage.removeItem("cartItems");
      localStorage.removeItem("itemCounts");
    } else {
      localStorage.setItem("cartItems", JSON.stringify(updatedCart));
      localStorage.setItem("itemCounts", JSON.stringify(newCounts));
    }
  };

  const handlePayment = async () => {
    if (!isAuthenticated) {
      setError("لطفاً ابتدا وارد حساب کاربری خود شوید");
      setTimeout(() => navigate("/login", { state: { from: "/shoppingCard" } }), 2000);
      return;
    }

    setLoading(true);
    setError("");

    try {
      // ✅ فقط ID و تعداد ارسال میشه، قیمت از بک‌اند محاسبه میشه
      const items = shopCount.map((item) => ({
        id: item._id || item.id,
        itemType: item.type,
        quantity: itemCounts[item.id] || 1
      }));

      console.log('📤 Sending payment request:', { items });

      const response = await api.post("/payment/create", { items });

      console.log('✅ Payment response:', response.data);

      if (response.data.success && response.data.url) {
        // ✅ پاک کردن سبد خرید
        setShopCount([]);
        setItemCounts({});
        localStorage.removeItem("cartItems");
        localStorage.removeItem("itemCounts");

        // ✅ ریدایرکت به درگاه
        window.location.href = response.data.url;
      } else {
        setError(response.data.message || "خطا در ایجاد درگاه");
      }
    } catch (err) {
      console.error("❌ Payment Error:", err);
      
      // ✅ نمایش خطاهای دقیق‌تر
      if (err.response?.status === 400) {
        setError(err.response.data.message || "اطلاعات سبد خرید نامعتبر است");
      } else if (err.response?.status === 404) {
        setError("برخی محصولات در دسترس نیستند");
      } else {
        setError("خطا در اتصال به سرور");
      }
    } finally {
      setLoading(false);
    }
  };

  if (shopCount.length === 0) {
    return (
      <div className="container mx-auto mt-14 px-4 text-center">
        <p className="text-2xl text-gray-500">سبد خرید شما خالی است.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto mt-14 px-4">
      <h2 className="text-3xl font-bold text-blue-600 mb-8 text-center">
        سبد خرید
      </h2>

      {error && (
        <p className="text-red-500 mb-4 text-center bg-red-50 p-3 rounded">
          {error}
        </p>
      )}

      <div className="space-y-4">
        {shopCount.map((item) => (
          <div
            key={item.id}
            className="flex flex-col sm:flex-row justify-between items-center bg-white shadow-md rounded-xl p-4 border"
          >
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <img
                src={getImageUrl(item.image)} 
                alt={item.title}
                className="w-20 h-20 object-cover rounded-lg"
                onError={(e) => {
                  e.target.src = '/assets/default-course.jpg';
                }}
              />
              <div>
                <h3 className="font-bold text-2xl md:text-3xl">{item.title}</h3>
                <p className="text-gray-500 text-xl md:text-2xl">
                  واحد: {item.price.toLocaleString("fa-IR")} تومان
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-3 sm:mt-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => changeCount(item.id, -1)}
                  className="px-3 py-1 bg-gray-200 rounded text-lg hover:bg-gray-300 transition"
                >
                  −
                </button>
                <span className="w-8 text-center font-bold">
                  {itemCounts[item.id] || 1}
                </span>
                <button
                  onClick={() => changeCount(item.id, 1)}
                  className="px-3 py-1 bg-gray-200 rounded text-lg hover:bg-gray-300 transition"
                >
                  +
                </button>
              </div>
              <button
                onClick={() => removeItem(item.id)}
                className="text-red-500 hover:text-red-700 text-xl md:text-2xl transition"
              >
                <IoTrashOutline />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
        <div className="flex justify-between items-center text-2xl font-bold">
          <span className="text-black">مجموع قابل پرداخت:</span>
          <span className="text-blue-700">
            {/* ✅ نمایش قیمت واقعی اگه موجود باشه */}
            {(verifiedTotal !== null ? verifiedTotal : tempTotal).toLocaleString("fa-IR")} تومان
          </span>
        </div>
        {verifiedTotal !== null && Math.abs(verifiedTotal - tempTotal) > 10 && (
          <p className="text-sm text-orange-600 mt-2">
            ⚠️ قیمت نهایی ممکن است با قیمت نمایشی متفاوت باشد
          </p>
        )}
      </div>

      <div className="mt-8 flex justify-center">
        <button
          onClick={handlePayment}
          disabled={loading}
          className={`px-8 py-3 rounded-lg text-white text-xl font-semibold shadow-md transition-all ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {loading ? "در حال اتصال به درگاه..." : "تأیید و پرداخت نهایی"}
        </button>
      </div>
    </div>
  );
};

export default ShoppingCard;

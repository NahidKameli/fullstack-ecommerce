import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../utils/api";

export function useShopHandler({
  id,
  title,
  description,
  summary,
  price,
  oldPrice,
  image,
  duration,
  discount,
  type,
  extra = {},
  shopCount = [],
  setShopCount = () => {},
  itemCounts = {},
  setItemCounts = () => {},
  isAuthenticated = false,
} = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [alreadyPurchased, setAlreadyPurchased] = useState(false);

  if (!id) return { inCart: false, shopHandler: () => {}, alreadyPurchased: false };

  const inCart = Array.isArray(shopCount) && shopCount.some((item) => item.id === id);

  const shopHandler = async () => {
    // 🛒 ۱. اگر ثبت نام نکرده
    if (!isAuthenticated) {
      const pendingItem = {
        id,
        title,
        description,
        summary,
        price,
        oldPrice,
        image,
        duration,
        discount,
        type,
        extra,
      };

      if (!localStorage.getItem("pendingPurchase")) {
        localStorage.setItem("pendingPurchase", JSON.stringify(pendingItem));
      }

      navigate("/register", { state: { from: location.pathname } });
      return;
    }

    // 🛒 ۲. اگر در سبد هست → حذف
    if (inCart) {
      const updatedCart = shopCount.filter((item) => item.id !== id);
      const updatedCounts = { ...itemCounts };
      delete updatedCounts[id];

      setShopCount(updatedCart);
      setItemCounts(updatedCounts);

      localStorage.setItem("cartItems", JSON.stringify(updatedCart));
      localStorage.setItem("itemCounts", JSON.stringify(updatedCounts));
      window.dispatchEvent(new Event("storage"));
      return;
    }

    // 🔒 ۳. چک خرید تکراری قبل از افزودن
    try {
      const res = await api.get(`/users/check-purchase/${type}/${id}`);
      if (res?.data?.purchased) {
        setAlreadyPurchased(true);
        setTimeout(() => setAlreadyPurchased(false), 3000); // پیام بعد ۳ ثانیه محو می‌شود
        return; // ⛔ جلوگیری از افزودن
      }
    } catch (err) {
      // اگر خطای شبکه بود، UX ادامه می‌یابد (عدم توقف)
    }

    // ✅ ۴. افزودن آیتم جدید به سبد
    const newItem = {
      id,
      title,
      description,
      summary,
      price,
      oldPrice,
      image,
      duration,
      discount,
      type,
      extra,
    };

    const updatedCart = [...shopCount, newItem];
    const updatedCounts = { ...itemCounts, [id]: 1 };

    setShopCount(updatedCart);
    setItemCounts(updatedCounts);

    localStorage.setItem("cartItems", JSON.stringify(updatedCart));
    localStorage.setItem("itemCounts", JSON.stringify(updatedCounts));
    window.dispatchEvent(new Event("storage"));
  };

  return { inCart, shopHandler, alreadyPurchased };
}

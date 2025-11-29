import React from "react";
import { useShopHandler } from "../hooks/useShopHandler";
import { CiClock1 } from "react-icons/ci";

function CourseCard({ 
  course = {}, 
  setModalData, 
  shopCount = [], 
  setShopCount = () => {}, 
  itemCounts = {}, 
  setItemCounts = () => {}, 
  isAuthenticated = false 
}) {
  const {
    _id,
    id,
    title = "",
    summary = "",
    description = "",
    price = 0,
    oldPrice = 0,
    image = "",
    duration = "",
    discount = false
  } = course || {};

  const courseId = _id || id;

  const { inCart, shopHandler, alreadyPurchased } = useShopHandler({
    id: courseId || "",
    title,
    description,
    summary,
    price,
    oldPrice,
    image,
    duration,
    discount,
    type: "course",
    shopCount,
    setShopCount,
    itemCounts,
    setItemCounts,
    isAuthenticated
  });

  // ✅ استفاده از VITE_API_BASE_URL برای تصاویر (بدون /api)
  const getImageUrl = (imagePath) => {
    if (!imagePath) {
      return '/assets/default-course.jpg';
    }
    
    // اگه Base64 باشه
    if (imagePath.startsWith('data:image')) {
      return imagePath;
    }
    
    // اگه URL کامل باشه
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    
    // ✅ استفاده از VITE_API_BASE_URL (نه VITE_API_URL)
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
    
    // ✅ اطمینان از اینکه / اضافی نباشه
    const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
    
    return `${baseUrl}${cleanPath}`;
  };

  if (!courseId) return null;

  const openDetails = () => {
    setModalData({
      isOpen: true,
      content: { 
        id: courseId, 
        title, 
        summary, 
        description, 
        price, 
        oldPrice, 
        image, 
        duration, 
        discount 
      },
    });
  };

  const formatPrice = (price) => price?.toLocaleString("fa-IR") || "0";

  return (
    <div className="group bg-white border-2 border-gray-100 rounded-2xl shadow-sm overflow-hidden h-full flex flex-col hover:shadow-2xl hover:border-blue-200 transition-all duration-500 hover:-translate-y-2">
      {/* تصویر */}
      <div className="relative overflow-hidden">
        <img 
          src={getImageUrl(image)} 
          alt={title} 
          className="w-full h-48 md:h-56 object-cover transition-transform duration-700 group-hover:scale-110"
          onError={(e) => {
            console.error('❌ Image failed to load:', e.target.src);
            e.target.src = '/assets/default-course.jpg';
          }}
        />
        
        {/* اورلی گرادینت */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        {/* بج تخفیف */}
        {discount && (
          <div className="absolute top-3 right-3">
            <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-lg font-bold px-3 py-1 rounded-full shadow-lg animate-pulse">
              🔥 تخفیف ویژه
            </div>
          </div>
        )}

        {/* مدت زمان */}
        {duration && (
          <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-sm text-white px-3 py-1 rounded-full flex items-center gap-1 text-lg">
            <CiClock1 className="text-lg" />
            <span>{duration}</span>
          </div>
        )}
      </div>

      {/* محتوا */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-2xl md:text-3xl mb-3 text-gray-800 group-hover:text-blue-600 transition-colors duration-300">
          {title}
        </h3>
        
        <p className="text-gray-600 text-xl md:text-2xl mb-4 flex-1 leading-relaxed line-clamp-2">
          {summary}
        </p>

        {/* قیمت */}
        <div className="mb-4">
          {oldPrice && discount && (
            <span className="strike text-gray-600 text-2xl block mb-1">
              {formatPrice(oldPrice)} تومان
            </span>
          )}
          <div className="flex items-baseline gap-2">
            <p className="text-blue-700 font-bold text-3xl md:text-4xl">
              {formatPrice(price)}
            </p>
            <span className="text-gray-600 text-2xl">تومان</span>
          </div>
        </div>

        {/* دکمه‌ها */}
        <div className="flex gap-3 mt-auto">
          <button
            onClick={openDetails}
            className="flex-1 px-4 py-3 border-2 cursor-pointer border-gray-300 rounded-xl text-xl md:text-2xl font-medium hover:bg-gray-50 hover:border-gray-400 transition-all duration-300"
          >
            جزئیات
          </button>
          
          <button
            onClick={shopHandler}
            className={`flex-1 px-2 py-1 cursor-pointer rounded-xl text-xl md:text-2xl font-medium text-white transition-all duration-300 transform hover:scale-105 ${
              inCart 
                ? "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-lg shadow-red-200" 
                : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-200"
            }`}
          >
            {inCart ? "حذف از سبد" : "خرید دوره"}
          </button>
        </div>
        {/* 🔻 پیام نمایش خرید قبلی */}
        {alreadyPurchased && (
          <p className="text-red-600 text-lg md:text-xl mt-2 text-center font-medium animate-fadeIn">
            شما قبلاً این محصول را خریداری کرده‌اید.
          </p>
        )}
      </div>
    </div>
  );
}

export default CourseCard;

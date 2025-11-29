import React from "react";
import { useShopHandler } from "../hooks/useShopHandler.js";
import { CiCalendar, CiLocationOn } from "react-icons/ci";

function EventCard({
  events = [],
  shopCount = [],
  setShopCount,
  itemCounts = {},
  setItemCounts,
  setEventModal,
  isAuthenticated = false,
}) {
  const openModal = (event) => {
    setEventModal({ isOpen: true, content: event });
  };

  if (!Array.isArray(events) || events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="text-6xl">📭</div>
        <p className="text-2xl text-gray-500 font-medium">هیچ رویدادی یافت نشد</p>
      </div>
    );
  }

  const sortedEvents = [...events].sort((a, b) => {
    const dateA = a.date ? new Date(a.date) : new Date(0);
    const dateB = b.date ? new Date(b.date) : new Date(0);
    return dateB - dateA; // نزولی (جدید → قدیم)
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      {sortedEvents.map((event, index) => {
        const eventDate = event.date ? new Date(event.date) : null;
        const now = new Date();
        const isExpired = eventDate && eventDate < now;

        return (
          <EventItem
            key={event._id}
            event={event}
            index={index}
            isExpired={isExpired}
            shopCount={shopCount}
            setShopCount={setShopCount}
            itemCounts={itemCounts}
            setItemCounts={setItemCounts}
            isAuthenticated={isAuthenticated}
            openModal={openModal}
          />
        );
      })}
    </div>
  );
}

function EventItem({
  event,
  index,
  isExpired,
  shopCount,
  setShopCount,
  itemCounts,
  setItemCounts,
  isAuthenticated,
  openModal,
}) {

  console.log(`🎴 Rendering Event Card:`, {
    title: event.title,
    date: event.date,
    dateDisplay: event.dateDisplay,
    isExpired,
    eventDate: new Date(event.date),
    now: new Date()
  });
  
  const { inCart, shopHandler, alreadyPurchased } = useShopHandler({
    id: event._id,
    title: event.title,
    summary: event.summary,
    description: event.description,
    price: event.price,
    image: event.image,
    type: "event",
    shopCount,
    setShopCount,
    itemCounts,
    setItemCounts,
    isAuthenticated,
  });

  // ✅ استفاده از VITE_API_BASE_URL برای تصاویر (بدون /api)
  const getImageUrl = (imagePath) => {
    if (!imagePath) {
      return 'https://via.placeholder.com/400x300?text=No+Event+Image';
    }
    
    if (imagePath.startsWith('data:image')) {
      return imagePath;
    }
    
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    
    // ✅ استفاده از VITE_API_BASE_URL (نه VITE_API_URL)
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
    const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
    
    return `${baseUrl}${cleanPath}`;
  };

  const formatPrice = (price) => price?.toLocaleString("fa-IR") || "0";

   // ✅ محاسبه ظرفیت باقیمانده
  const availableSeats = event.capacity 
    ? Math.max(0, event.capacity - (event.registeredCount || 0))
    : Infinity;
  
  const isFull = event.capacity && availableSeats <= 0;
  const isAlmostFull = event.capacity && availableSeats > 0 && availableSeats <= 5;

  return (
    <div 
      className="group bg-white border-2 border-gray-100 rounded-2xl shadow-sm overflow-hidden h-full flex flex-col hover:shadow-2xl hover:border-blue-200 transition-all duration-500 hover:-translate-y-2 opacity-0 animate-fadeIn"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* تصویر */}
      <div className="relative overflow-hidden">
        <img
          src={getImageUrl(event.image)}
          alt={event.title}
          className="w-full h-48 md:h-56 object-cover transition-transform duration-700 group-hover:scale-110"
          onError={(e) => {
            console.error('❌ Failed to load event image:', e.target.src);
            e.target.src = 'https://via.placeholder.com/400x300?text=Event+Image+Not+Found';
          }}
        />
        
        {/* اورلی گرادینت */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        {/* اطلاعات روی عکس */}
        <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
          <div className="bg-black/70 backdrop-blur-sm text-white px-3 py-1 rounded-full flex items-center gap-1 text-xl">
            <CiCalendar className="text-xl" />
            <span>{event.dateDisplay}</span>
          </div>
          
          {event.location && (
            <div className="bg-black/70 backdrop-blur-sm text-white px-3 py-1 rounded-full flex items-center gap-1 text-xl max-w-[180px]">
              <CiLocationOn className="text-xl flex-shrink-0" />
              <span className="truncate text-xl">{event.location}</span>
            </div>
          )}
        </div>
        
        {/* بج پایان‌یافته */}
        {isExpired && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center backdrop-blur-sm">
            <div className="bg-gradient-to-r from-red-500 to-red-600 text-white text-xl font-bold px-6 py-3 rounded-full shadow-lg animate-pulse">
              ⏰ پایان‌یافته
            </div>
          </div>
        )}
      </div>

      {/* محتوا */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-2xl md:text-3xl mb-3 text-gray-800 group-hover:text-blue-600 transition-colors duration-300 line-clamp-2">
          {event.title}
        </h3>

        <p className="text-gray-600 text-xl md:text-2xl mb-4 flex-1 leading-relaxed line-clamp-2">
          {event.summary || "خلاصه‌ای موجود نیست"}
        </p>

         {/* ✅ نمایش ظرفیت */}
        {event.capacity && (
          <div className={`mb-3 px-3 py-2 rounded-lg border-2 ${
            isFull 
              ? 'bg-red-50 border-red-300' 
              : isAlmostFull 
                ? 'bg-orange-100 border-orange-300'
                : 'bg-green-100 border-green-300'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xl md:text-2xl font-medium">
                {isFull ? '❌ ظرفیت تکمیل' : `🎫 ${availableSeats} جای خالی`}
              </span>
              <span className="text-xl md:text-2xl text-gray-500">
                {event.registeredCount || 0}/{event.capacity}
              </span>
            </div>
          </div>
        )}

        {/* قیمت */}
        <div className="mb-4">
          <div className="flex items-baseline gap-2">
            <p className="text-blue-700 font-bold text-3xl md:text-4xl">
              {formatPrice(event.price)}
            </p>
            <span className="text-gray-600 text-2xl">تومان</span>
          </div>
        </div>

        {/* دکمه‌ها */}
        <div className="flex gap-3 mt-auto">
          <button
            onClick={() => openModal(event)}
            className="flex-1 px-4 py-3 cursor-pointer border-2 border-gray-300 rounded-xl text-xl md:text-2xl font-medium hover:bg-gray-50 hover:border-gray-400 transition-all duration-300"
          >
            جزئیات
          </button>

          <button
            onClick={() => !isExpired && !isFull && shopHandler()}
            disabled={isExpired || isFull}
            className={`flex-1 px-2 py-1 rounded-xl text-xl cursor-pointer md:text-2xl font-medium text-white transition-all duration-300 transform hover:scale-105 ${
              isExpired || isFull
                ? "bg-gray-400 cursor-not-allowed opacity-60"
                : inCart
                ? "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-lg shadow-red-200"
                : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-200"
            }`}
          >
            {isExpired 
              ? "پایان‌یافته" 
              : isFull 
                ? "ظرفیت تکمیل"
                : inCart 
                  ? "حذف از سبد" 
                  : "ثبت‌نام"}
          </button>
        </div>
        {/* 🔻 پیام نمایش خرید قبلی */}
        {alreadyPurchased && (
          <p className="text-red-700 text-lg md:text-xl mt-2 text-center font-medium animate-fadeIn">
            شما قبلاً این محصول را خریداری کرده‌اید.
          </p>
        )}
      </div>
    </div>
  );
}

export default EventCard;

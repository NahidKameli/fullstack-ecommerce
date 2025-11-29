import { useEffect } from "react";
import DOMPurify from "dompurify";

function EventModal({ modalData, setModalData }) {

  // ✅ useEffect اول - Scroll Lock
  useEffect(() => {
    if (modalData?.isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [modalData?.isOpen]);

  // ✅ useEffect دوم - Escape Key
  useEffect(() => {
    if (!modalData?.isOpen) return;

    const onKey = (e) => {
      if (e.key === "Escape") {
        setModalData({ isOpen: false, content: null });
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalData?.isOpen, setModalData]);

  if (!modalData?.isOpen || !modalData.content) return null;

  const { title, description, dateDisplay, dateISO, image, location } = modalData.content || {};
  const eventDate = dateISO ? new Date(dateISO) : null;
  const now = new Date();
  const isExpired = eventDate ? eventDate < now : false;

  const handleModalClose = () => {
    try {
      setModalData({ isOpen: false, content: null });
    } catch (err) {
      console.error('Error closing event modal:', err);
    }
  };

  // ✅ استفاده از VITE_API_BASE_URL برای تصاویر (بدون /api)
  const getImageUrl = (imagePath) => {
    console.log('🖼️ Event Modal Image Path:', imagePath);
    
    if (!imagePath) {
      console.log('⚠️ No image, using placeholder');
      return 'https://via.placeholder.com/800x600?text=No+Event+Image';
    }
    
    if (imagePath.startsWith('data:image')) {
      console.log('✅ Base64 image');
      return imagePath;
    }
    
    if (imagePath.startsWith('http')) {
      console.log('✅ Full URL');
      return imagePath;
    }
    
    // ✅ استفاده از VITE_API_BASE_URL (نه VITE_API_URL)
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
    const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
    const finalUrl = `${baseUrl}${cleanPath}`;
    
    console.log('🔗 Event Modal Final URL:', finalUrl);
    
    return finalUrl;
  };

  // ✅ سینیتایز کردن HTML
  const sanitizedDescription = description ? DOMPurify.sanitize(description) : "";

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      aria-modal="true"
      role="dialog"
    >
      {/* اورلی */}
      <div 
        className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/50 to-black/60 backdrop-blur-md transition-opacity duration-300" 
        onClick={handleModalClose}
      />

      {/* کارت مودال */}
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl p-5 md:p-6 max-w-5xl w-full max-h-[90vh] overflow-y-auto animate-[fadeIn_0.3s_ease] border-2 border-orange-200">
        
        {/* دکمه بستن */}
        <button
          onClick={handleModalClose}
          className="absolute top-3 left-3 text-white bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-full w-10 h-10 flex items-center justify-center text-2xl font-bold shadow-lg transition-all duration-300 hover:scale-110 z-10"
          aria-label="بستن"
        >
          ×
        </button>

        {/* بج پایان‌یافته */}
        {isExpired && (
          <div className="mb-4 bg-gradient-to-r from-red-500 to-red-600 text-white text-center py-2 px-4 rounded-full text-xl font-bold shadow-lg animate-pulse">
            ⏰ این رویداد پایان یافته است
          </div>
        )}

        {/* عکس بالا - افقی تمام‌عرض */}
        {image && (
          <div className="w-full rounded-xl overflow-hidden shadow-lg border-2 border-orange-100 mb-6">
            <img 
              src={getImageUrl(image)}
              alt={title || 'Event Image'} 
              className="w-full h-64 md:h-80 object-cover hover:scale-105 transition-transform duration-500" 
              onError={(e) => {
                console.error('❌ Failed to load event modal image:', e.target.src);
                e.target.src = 'https://via.placeholder.com/800x600?text=Event+Image+Not+Found';
              }}
            />
          </div>
        )}

        {/* محتوا */}
        <div className="flex flex-col text-gray-700">
          
          {/* عنوان */}
          {title && (
            <h2 className="text-2xl md:text-3xl font-bold mb-4 bg-gradient-to-r from-orange-600 to-green-600 bg-clip-text text-transparent">
              {title}
            </h2>
          )}

          {/* تاریخ و مکان */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            {dateDisplay && (
              <div className="flex items-center gap-2 text-orange-600 text-lg md:text-2xl bg-orange-50 px-3 py-2 rounded-lg">
                <span className="text-2xl">📅</span>
                <span className="font-medium">{dateDisplay}</span>
              </div>
            )}

            {location && (
              <div className="flex items-center gap-2 text-green-600 text-lg md:text-xl bg-green-50 px-3 py-2 rounded-lg">
                <span className="text-2xl">📍</span>
                <span className="font-medium">{location}</span>
              </div>
            )}
          </div>

          {/* ✅ توضیحات - با DOMPurify */}
          {sanitizedDescription && (
            <div 
              className="text-2xl leading-relaxed whitespace-pre-line mb-4 text-gray-700 prose prose-lg max-w-none" 
              dangerouslySetInnerHTML={{ __html: sanitizedDescription }} 
            />
          )}

          {/* دکمه بستن */}
          <button
            onClick={handleModalClose}
            className="mt-4 w-full text-2xl py-3 bg-gradient-to-r from-orange-500 to-green-500 hover:from-orange-600 hover:to-green-600 text-white xl font-medium rounded-xl shadow-lg transition-all duration-300 transform hover:scale-105"
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  );
}

export default EventModal;

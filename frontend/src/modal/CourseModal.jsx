import { useEffect } from "react";
import { CiClock1 } from "react-icons/ci";
import { IoClose } from "react-icons/io5";
import DOMPurify from "dompurify";

const CourseModal = ({ modalData, setModalData }) => {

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

  const { title, description, image, duration, price, oldPrice, discount } = modalData.content;
  const close = () => setModalData({ isOpen: false, content: null });
  const formatPrice = (price) => price?.toLocaleString("fa-IR") || "0";

  // ✅ استفاده از VITE_API_BASE_URL برای تصاویر (بدون /api)
  const getImageUrl = (imagePath) => {
    console.log('🖼️ Course Modal Image Path:', imagePath);
    
    if (!imagePath) {
      console.log('⚠️ No image, using placeholder');
      return '/assets/default-course.jpg';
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
    
    console.log('🔗 Course Modal Final URL:', finalUrl);
    
    return finalUrl;
  };

  // ✅ سینیتایز کردن HTML
  const sanitizedDescription = description 
    ? DOMPurify.sanitize(description.replace(/\n/g, "<br />")) 
    : "توضیحاتی موجود نیست";

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4" 
      aria-modal="true" 
      role="dialog"
    >
      {/* پس‌زمینه */}
      <div 
        className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/50 to-black/60 backdrop-blur-md transition-opacity duration-300" 
        onClick={close} 
      />

      {/* باکس مودال */}
      <div className="relative z-10 w-full max-w-6xl bg-white rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto transform transition-all duration-300 scale-100">
        
        {/* دکمه بستن */}
        <button
          onClick={close}
          className="absolute top-4 left-4 z-20 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-full w-10 h-10 flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110"
          aria-label="بستن"
        >
          <IoClose className="text-2xl" />
        </button>

        <div className="flex flex-col lg:flex-row">
          
          {/* تصویر */}
          <div className="lg:w-2/5 w-full relative overflow-hidden">
            <img
              src={getImageUrl(image)}
              alt={title || 'Course Image'}
              className="w-full h-72 lg:h-full object-cover"
              onError={(e) => {
                console.error('❌ Failed to load course modal image:', e.target.src);
                e.target.src = '/assets/default-course.jpg';
              }}
            />
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
            
            {discount && (
              <div className="absolute top-4 right-4 bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-bold px-4 py-2 rounded-full shadow-lg">
                🔥 تخفیف ویژه
              </div>
            )}

            {duration && (
              <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-full flex items-center gap-2">
                <CiClock1 className="text-xl" />
                <span className="text-lg">{duration}</span>
              </div>
            )}
          </div>

          {/* محتوا */}
          <div className="lg:w-3/5 w-full flex flex-col">
            
            {/* هدر */}
            <div className="p-6 pb-4 border-b border-gray-200">
              <h3 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-3">
                {title}
              </h3>
              
              {price && (
                <div className="flex items-center gap-3">
                  {oldPrice && discount && (
                    <span className="strike text-gray-400 text-xl md:text-2xl">
                      {formatPrice(oldPrice)} تومان
                    </span>
                  )}
                  <div className="flex items-baseline gap-2">
                    <span className="text-blue-700 font-bold text-4xl">
                      {formatPrice(price)}
                    </span>
                    <span className="text-gray-600 text-xl">تومان</span>
                  </div>
                </div>
              )}
            </div>

            {/* تب */}
            <div className="px-6 pt-4 border-b border-gray-200">
              <div className="inline-block pb-3 border-b-4 border-blue-600">
                <span className="text-blue-700 font-bold text-xl">📖 معرفی دوره</span>
              </div>
            </div>

            {/* ✅ محتوای اصلی - با DOMPurify */}
            <div 
              className="flex-1 p-6 overflow-auto" 
              style={{ maxHeight: "calc(85vh - 250px)" }}
            >
              <div
                className="text-gray-700 leading-relaxed text-2xl space-y-4"
                dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
              />
            </div>

            {/* فوتر */}
            <div className="p-6 pt-4 border-t border-gray-200">
              <button
                onClick={close}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-2xl font-medium py-4 rounded-xl shadow-lg transition-all duration-300 hover:scale-[1.02]"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseModal;

import { useState, useEffect, useRef } from "react";
import api from "../utils/api";

function Testimonials() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchApprovedTestimonials();
  }, []);

  const fetchApprovedTestimonials = async () => {
    try {
      console.log("🔍 Fetching testimonials...");
      
      const response = await api.get("/contacts", {
        params: { approved: true }
      });

      console.log("✅ Testimonials fetched:", response.data);
      
      setTestimonials(response.data || []);
      setError(null);
    } catch (err) {
      console.error("❌ Error fetching testimonials:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ اسکرول خودکار (کندتر: 5 ثانیه)
  useEffect(() => {
    if (testimonials.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % testimonials.length;
        console.log(`📍 Auto-scrolling to index: ${nextIndex}`);
        return nextIndex;
      });
    }, 8000); 

    return () => clearInterval(interval);
  }, [testimonials.length]);

  // ✅ تابع کلیک روی نقطه‌ها
  const scrollToIndex = (index) => {
    console.log(`🖱️ Clicked on dot ${index}`);
    setCurrentIndex(index);
  };

  return (
    <section className="relative py-20 overflow-hidden">
      {/* گل بزرگ پس‌زمینه */}
      <img
        className="absolute top-1/2 left-[70%] transform -translate-x-1/2 -translate-y-1/2 w-[70%] sm:w-[55%] lg:w-[45%] opacity-20 dark:opacity-10 animate-[float_6s_ease-in-out_infinite] pointer-events-none z-0"
        src="/assets/flower.png"
        alt="flower decoration"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4">
        {/* عنوان */}
        <h2 className="text-5xl font-bold text-center mb-12 text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400">
          نظرات کاربران
        </h2>

        {/* لودینگ */}
        {loading && (
          <div className="text-center text-gray-600 dark:text-gray-400 py-8">
            در حال بارگذاری نظرات...
          </div>
        )}

        {/* خطا */}
        {error && (
          <div className="text-center text-red-600 dark:text-red-400 py-8">
            خطا در بارگذاری نظرات: {error}
          </div>
        )}

        {/* نمایش نظرات */}
        {!loading && !error && (
          <>
            {testimonials.length === 0 ? (
              <div className="text-center text-gray-600 dark:text-gray-400 py-8 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8">
                <p className="text-3xl">هنوز نظری تایید نشده است</p>
                <p className="text-2xl mt-2 text-gray-500">پس از تایید نظرات توسط مدیر، نمایش داده می‌شوند</p>
              </div>
            ) : (
              <>
                {/* ✅ Wrapper با overflow-hidden و ارتفاع ثابت */}
                <div className="relative overflow-hidden mb-12 h-[280px]">
                  {/* ✅ اسلایدر با transform */}
                  <div 
                    ref={scrollRef}
                    className="flex gap-6 transition-transform duration-700 ease-in-out h-full"
                    style={{
                      transform: `translateX(${currentIndex * (320 + 24)}px)`
                    }}
                  >
                    {testimonials.map((item) => (
                      <div
                        key={item._id}
                        className="flex-shrink-0 w-80 h-full bg-white/30 dark:bg-gray-800/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-purple-200 dark:border-purple-700 hover:scale-105 flex flex-col"
                      >
                        {/* آواتار و نام */}
                        <div className="flex items-center mb-4 flex-shrink-0">
                          <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                            {item.name?.charAt(0).toUpperCase() || "؟"}
                          </div>
                          <div className="mr-3">
                            <h3 className="font-bold text-gray-800 dark:text-white break-words text-lg">
                              {item.name || "کاربر ناشناس"}
                            </h3>
                          </div>
                        </div>

                        {/* ✅ متن نظر با محدودیت ارتفاع و اسکرول */}
                        <div className="flex-1 overflow-y-auto mb-3 scrollbar-thin scrollbar-thumb-purple-400 scrollbar-track-transparent">
                          <p className="text-gray-700 text-lg md:text-xl dark:text-gray-300 leading-relaxed break-words">
                            {item.message || "بدون متن"}
                          </p>
                        </div>

                        {/* تاریخ */}
                        {/* {item.createdAt && (
                          <p className="text-lg text-gray-400 dark:text-gray-500 flex-shrink-0">
                            {new Date(item.createdAt).toLocaleDateString("fa-IR")}
                          </p>
                        )} */}
                      </div>
                    ))}
                  </div>
                </div>

                {/* اندیکاتورهای نقطه‌ای */}
                {testimonials.length > 1 && (
                  <div className="flex justify-center gap-2 mb-8">
                    {testimonials.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => scrollToIndex(index)}
                        className={`transition-all duration-300 rounded-full ${
                          index === currentIndex
                            ? 'bg-purple-600 dark:bg-purple-400 w-8 h-3'
                            : 'bg-gray-300 dark:bg-gray-600 w-3 h-3 hover:bg-gray-400'
                        }`}
                        aria-label={`رفتن به نظر ${index + 1}`}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* CTA Box */}
        <div className="mt-20">
          <div className="group bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-1 rounded-3xl shadow-2xl hover:shadow-purple-500/50 transition-all duration-500">
            <div className="backdrop-blur-xl bg-white/90 dark:bg-gray-800/90 rounded-3xl p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 border border-white/20">
              <p className="gradient-text text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 leading-relaxed flex-1 text-center md:text-right">
                عمیق‌تر شوید و بیداری معنوی خود را تجربه کنید
              </p>
              <a href="/articlePage">
                <button className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white text-xl md:text-2xl px-8 py-3 rounded-xl font-bold shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 whitespace-nowrap">
                  بیشتر بدانید
                </button>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Testimonials;

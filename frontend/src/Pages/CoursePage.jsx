import { useState, useEffect, useRef, useCallback } from "react";
import SearchFilter from "../courses/SearchFilter";
import CourseHero from "../courses/CourseHero";
import CourseGrid from "../courses/CourseGrid";
import api from '../utils/api';
import { useAuth } from "../hooks/useAuth";
import { io } from "socket.io-client";

function CoursePage({ shopCount, setShopCount, setItemCounts, itemCounts, setModalData }) {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isAuthenticated } = useAuth();

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const limit = 6;

  const socketRef = useRef(null);
  const currentPageRef = useRef(currentPage);
  const fetchTimeoutRef = useRef(null); // ✅ برای debounce مشترک

  // ✅ Config از ENV
  const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'https://angelhappiiness.com';
  const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://angelhappiiness.com';

  // ✅ SEO
  useEffect(() => {
    document.title = "دوره‌ها - Angelhappiiness";

    const updateOrCreateMeta = (selector, attributes, content) => {
      let element = document.querySelector(selector);
      if (!element) {
        element = document.createElement(selector.startsWith('link') ? 'link' : 'meta');
        Object.entries(attributes).forEach(([key, value]) => {
          element.setAttribute(key, value);
        });
        document.head.appendChild(element);
      }
      if (content !== undefined) {
        if (selector.startsWith('link')) {
          element.href = content;
        } else {
          element.content = content;
        }
      }
      return element;
    };

    // Meta tags
    updateOrCreateMeta('meta[name="description"]', { name: 'description' }, 
      'مشاهده و خرید بهترین دوره‌های آموزش فردی، رشد شخصی و توسعه حرفه‌ای در آنجل هپینس'
    );
    
    updateOrCreateMeta('meta[name="keywords"]', { name: 'keywords' },
      'دوره آموزشی, آموزش آنلاین, رشد فردی, توسعه شخصی, دوره حرفه‌ای'
    );

    // Open Graph
    const ogTags = [
      ['og:type', 'website'],
      ['og:title', 'دوره‌های آموزشی - Angelhappiiness'],
      ['og:description', 'بهترین دوره‌های آموزش فردی و حرفه‌ای'],
      ['og:url', `${BASE_URL}/coursePage`],
      ['og:image', `${BASE_URL}/assets/courses-default.jpg`]
    ];

    ogTags.forEach(([property, content]) => {
      updateOrCreateMeta(`meta[property="${property}"]`, { property }, content);
    });

    // Twitter Card
    const twitterTags = [
      ['twitter:card', 'summary_large_image'],
      ['twitter:title', 'Courses - Angelhappiiness'],
      ['twitter:description', 'Best personal development courses'],
      ['twitter:image', `${BASE_URL}/assets/courses-default.jpg`]
    ];

    twitterTags.forEach(([name, content]) => {
      updateOrCreateMeta(`meta[name="${name}"]`, { name }, content);
    });

    // Canonical
    updateOrCreateMeta('link[rel="canonical"]', { rel: 'canonical' }, `${BASE_URL}/coursePage`);

    // Cleanup
    return () => {
      document.title = 'Angelhappiiness | آنجل هپینس';
    };
  }, [BASE_URL]);

  // ✅ Update ref
  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  // ✅ Fetch با useCallback (برای dependency)
  const fetchCourses = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams({
        page,
        limit,
        ...(search && { search }),
        ...(filter !== 'all' && { filter })
      });

      const response = await api.get(`/courses?${params}`);

      setCourses(response.data.courses || response.data.data || []);
      setTotalPages(response.data.totalPages || 1);
      setTotalCount(response.data.total || 0);
      setCurrentPage(page);
      setError(null);
    } catch (err) {
      console.error("❌ Error:", err);
      setError("خطا در دریافت دوره‌ها");
    } finally {
      setLoading(false);
    }
  }, [search, filter, limit]); // ✅ dependencies درست

  // ✅ Fetch اولیه
  useEffect(() => {
    fetchCourses(1);
  }, []); // ✅ فقط یکبار

  // ✅ Socket.IO
  useEffect(() => {
    socketRef.current = io(SOCKET_URL, {
      transports: ["websocket"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5
    });

    socketRef.current.on("connect", () => {
      console.log("✅ Socket connected (Courses)");
    });

    socketRef.current.on("connect_error", (error) => {
      console.error("❌ Socket connection error:", error);
    });

    socketRef.current.on("dataUpdated", (data) => {
      console.log("📡 Received update (Courses):", data);
      
      if (data.type === 'courses') {
        // ✅ Debounce برای جلوگیری از fetch مکرر
        if (fetchTimeoutRef.current) {
          clearTimeout(fetchTimeoutRef.current);
        }
        
        fetchTimeoutRef.current = setTimeout(() => {
          fetchCourses(currentPageRef.current);
        }, 500);
      }
    });

    return () => {
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [SOCKET_URL, fetchCourses]);

  // ✅ مدیریت pendingPurchase
  useEffect(() => {
    if (!isAuthenticated) return;

    const pendingItem = JSON.parse(localStorage.getItem("pendingPurchase"));
    if (!pendingItem) return;

    const exists = shopCount.find(item => item.id === pendingItem.id);

    if (!exists) {
      setShopCount((prev) => [...prev, pendingItem]);
      setItemCounts((prev) => ({
        ...prev,
        [pendingItem.id]: 1
      }));
    } else {
      setItemCounts((prev) => ({
        ...prev,
        [pendingItem.id]: (prev[pendingItem.id] || 0) + 1
      }));
    }

    localStorage.removeItem("pendingPurchase");
  }, [isAuthenticated]); // ✅ فقط وقتی auth عوض میشه

  // ✅ جستجو/فیلتر با debounce
  useEffect(() => {
    // ✅ Skip اولین رندر
    if (search === "" && filter === "all") return;

    const timer = setTimeout(() => {
      fetchCourses(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, filter, fetchCourses]);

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
          onClick={() => fetchCourses(currentPage)}
          className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-xl"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4">
      <CourseHero totalCount={totalCount} />
      
      <SearchFilter
        setSearch={setSearch}
        setFilter={setFilter}
        filter={filter}
        search={search}
      />
      
      <CourseGrid
        courses={courses}
        setCourses={setCourses}
        setModalData={setModalData}
        shopCount={shopCount}
        setShopCount={setShopCount}
        itemCounts={itemCounts}
        setItemCounts={setItemCounts}
        isAuthenticated={isAuthenticated}
      />

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 my-12 flex-wrap">
          <button
            onClick={() => fetchCourses(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className={`px-5 py-2 rounded-lg text-xl font-medium transition ${
              currentPage === 1 
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
            aria-label="صفحه قبلی"
          >
            قبلی
          </button>

          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
            // ✅ نمایش 5 صفحه فقط (برای تعداد زیاد)
            let pageNum;
            if (totalPages <= 5) {
              pageNum = i + 1;
            } else if (currentPage <= 3) {
              pageNum = i + 1;
            } else if (currentPage >= totalPages - 2) {
              pageNum = totalPages - 4 + i;
            } else {
              pageNum = currentPage - 2 + i;
            }

            return (
              <button
                key={pageNum}
                onClick={() => fetchCourses(pageNum)}
                className={`px-4 py-2 rounded-lg text-xl font-medium transition ${
                  pageNum === currentPage
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 hover:bg-gray-300"
                }`}
                aria-label={`صفحه ${pageNum}`}
                aria-current={pageNum === currentPage ? 'page' : undefined}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            onClick={() => fetchCourses(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className={`px-5 py-2 rounded-lg text-xl font-medium transition ${
              currentPage === totalPages 
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
            aria-label="صفحه بعدی"
          >
            بعدی
          </button>
        </div>
      )}
    </main>
  );
}

export default CoursePage;

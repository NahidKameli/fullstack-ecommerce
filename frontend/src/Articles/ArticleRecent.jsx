import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api";

function ArticleRecent() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 6;

  const fetchArticles = async (page = 1) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get(`/articles?page=${page}&limit=${limit}`);
      
      setArticles(response.data.articles || response.data.data || []);
      setTotalPages(response.data.totalPages || 1);
      setCurrentPage(page);
    } catch (err) {
      console.error("❌ Error fetching articles:", err);
      setError("خطا در دریافت مقالات");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles(1);
  }, []);

  const getImageUrl = (imagePath) => {
    console.group("🔗 IMAGE URL GENERATION");
    console.log("Input:", imagePath);

    if (!imagePath) {
      console.log("❌ No path - using placeholder");
      console.groupEnd();
      return "https://via.placeholder.com/400x300?text=No+Image";
    }

    if (imagePath.startsWith("http")) {
      console.log("✅ Already full URL");
      console.groupEnd();
      return imagePath;
    }

    // ✅ حذف / های اضافی از اول
    let cleanPath = imagePath.replace(/^\/+/, '');

    // ✅ اگه با uploads/ شروع نشده، اضافه نکن
    // فقط بساز: http://localhost:5000/uploads/...
    const url = `http://localhost:5000/${cleanPath}`;

    console.log("Cleaned Path:", cleanPath);
    console.log("✅ Final URL:", url);
    console.groupEnd();

    return url;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl text-gray-600">در حال بارگذاری...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl text-red-600">خطا: {error}</div>
      </div>
    );
  }

  if (!Array.isArray(articles)) {
    return <div className="text-center py-16">خطا در دریافت مقالات</div>;
  }

  return (
    <div className="container mx-auto px-4 sm:px-4 md:px-10 py-16">
      <h2 className="text-4xl md:text-5xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-bold text-center mb-12 text-gray-800">
        مقالات اخیر
      </h2>

      {articles.length === 0 ? (
        <div className="text-center text-gray-600">هیچ مقاله‌ای یافت نشد</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {articles.slice(0, 6).map((article) => (
            <Link
              key={article._id}
              to={`/article/${article._id}`}
              className="group"
            >
              <article className="bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 flex flex-col h-full">
                {/* تصویر */}
                <div className="relative h-56 overflow-hidden flex-shrink-0 bg-gray-200">
                  <img
                    src={getImageUrl(article.image)}
                    alt={article.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    onError={(e) => {
                      console.log("❌ Image Load Failed!");
                      console.log("   Attempted URL:", e.target.src);
                      console.log("   Article ID:", article._id);
                      console.log("   Original path:", article.image);
                      e.target.src = "https://via.placeholder.com/400x300?text=Error+Loading+Image";
                    }}
                    onLoad={(e) => {
                      console.log("✅ Image Loaded Successfully!");
                      console.log("   URL:", e.target.src);
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                </div>

                {/* محتوا */}
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-2xl font-bold mb-3 text-gray-800 group-hover:text-blue-600 transition-colors line-clamp-2">
                    {article.title}
                  </h3>

                  <p className="text-gray-600 mb-4 line-clamp-3 leading-relaxed flex-1 text-xl md:text-2xl">
                    {article.summary || "خلاصه‌ای موجود نیست"}
                  </p>

                  <div className="flex items-center justify-between text-sm text-gray-500 mt-auto">
                    <span className="flex items-center gap-2 text-xl md:text-2xl">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" />
                      </svg>
                      {new Date(article.createdAt).toLocaleDateString("fa-IR")}
                    </span>

                    <span className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-full font-bold text-lg group-hover:from-blue-600 group-hover:to-purple-700 transition-all duration-300">
                      ادامه مطلب ←
                    </span>
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      )}

      {articles.length > 6 && (
        <div className="text-center mt-12">
          <Link
            to="/articlePage"
            className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-full font-bold hover:shadow-xl transition-all duration-300 hover:scale-105"
          >
            مشاهده همه مقالات
          </Link>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-8">
          <button
            onClick={() => fetchArticles(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className={`px-4 py-2 rounded-lg text-xl transition ${currentPage === 1
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
          >
            قبلی
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => fetchArticles(page)}
              className={`px-3 py-2 rounded-lg text-xl transition ${page === currentPage
                ? "bg-blue-600 text-white"
                : "bg-gray-200 hover:bg-gray-300"
                }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => fetchArticles(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className={`px-4 py-2 rounded-lg text-xl transition ${currentPage === totalPages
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

export default ArticleRecent;
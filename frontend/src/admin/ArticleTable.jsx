import React from "react";

// ✅ اضافه کن: تنظیمات URL
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const BASE_URL = API_URL.replace('/api', ''); // http://localhost:5000

function ArticleTable({ filteredArticles = [], handleEdit, handleDelete }) {
  
  // ✅ تابع برای ساخت URL صحیح عکس
  const getImageUrl = (imagePath) => {
    if (!imagePath) return 'https://via.placeholder.com/150';
    
    // اگه عکس از خود سایت باشه (شروع با http)
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    
    // اگه شروع با / باشه، مسیر کامله
    if (imagePath.startsWith('/uploads')) {
      return `${BASE_URL}${imagePath}`;
    }
    
    // اگه فقط نام فایل باشه
    return `${BASE_URL}/uploads/articles/${imagePath}`;
  };

  if (!filteredArticles || !Array.isArray(filteredArticles)) {
    return (
      <div className="text-center p-4" style={{ color: 'var(--text-primary)' }}>
        داده‌ای برای نمایش وجود ندارد.
      </div>
    );
  }

  return (
    <div className="rounded-lg shadow-lg overflow-hidden" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* ✅ موبایل */}
      <div className="grid gap-4 p-4 md:hidden">
        {filteredArticles.length === 0 ? (
          <div className="text-center" style={{ color: 'var(--text-secondary)' }}>
            هیچ مقاله‌ای یافت نشد.
          </div>
        ) : (
          filteredArticles.map((article) => (
            <div
              key={article._id}
              className="border rounded-lg p-4 shadow-sm"
              style={{
                backgroundColor: 'var(--card-bg)',
                borderColor: 'var(--border-color)',
              }}
            >
              <div className="flex flex-col space-y-2 text-xl">
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>عنوان:</strong> {article.title || "-"}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>خلاصه:</strong>{" "}
                  {article.summary ? article.summary.slice(0, 60) + "..." : "-"}
                </div>
                <div className="flex justify-center">
                  <img
                    src={getImageUrl(article.image)}
                    alt={article.title}
                    className="w-24 h-24 object-cover rounded"
                    onError={(e) => {
                      console.error('❌ Image failed:', e.target.src);
                      e.target.src = 'https://via.placeholder.com/150';
                    }}
                    onLoad={() => console.log('✅ Image loaded:', article.image)}
                  />
                </div>
              </div>

              {/* ✅ دکمه‌ها */}
              <div className="flex gap-2 mt-3 pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
                <button
                  onClick={() => handleEdit(article)}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition text-xl font-medium"
                >
                  ویرایش
                </button>
                <button
                  onClick={() => handleDelete(article._id)}
                  className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition text-xl font-medium"
                >
                  حذف
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ✅ دسکتاپ */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-center table-auto">
          <thead>
            <tr className="bg-blue-600 text-white text-2xl">
              <th className="py-3 px-4">عنوان</th>
              <th className="py-3 px-4">خلاصه</th>
              <th className="py-3 px-4">تصویر</th>
              <th className="py-3 px-4">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {filteredArticles.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center py-6" style={{ color: 'var(--text-secondary)' }}>
                  هیچ مقاله‌ای یافت نشد.
                </td>
              </tr>
            ) : (
              filteredArticles.map((article) => (
                <tr
                  key={article._id}
                  className="border-b hover:bg-opacity-50 transition text-2xl"
                  style={{ borderColor: 'var(--border-color)' }}
                >
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    {article.title || "-"}
                  </td>
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    {article.summary ? article.summary.slice(0, 50) + "..." : "-"}
                  </td>
                  <td className="py-3 px-4">
                    <img
                      src={getImageUrl(article.image)}
                      alt={article.title || "تصویر"}
                      className="w-16 h-16 object-cover rounded mx-auto"
                      onError={(e) => {
                        console.error('❌ Image failed:', e.target.src);
                        e.target.src = "https://via.placeholder.com/150";
                      }}
                      onLoad={() => console.log('✅ Image loaded:', article.image)}
                    />
                  </td>

                  <td className="py-3 px-4 flex justify-center gap-2 mt-3.5">
                    <button
                      onClick={() => handleEdit(article)}
                      className="bg-blue-600 text-white py-1 px-3 rounded-lg hover:bg-blue-700 transition text-xl"
                    >
                      ویرایش
                    </button>
                    <button
                      onClick={() => handleDelete(article._id)}
                      className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 text-xl font-medium transition duration-200"
                    >
                      حذف
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ArticleTable;

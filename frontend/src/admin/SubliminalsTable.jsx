import React from "react";

function SubliminalsTable({ filteredSubliminals = [], handleEdit, handleDelete }) {
  if (!filteredSubliminals || !Array.isArray(filteredSubliminals)) {
    return (
      <div className="text-center p-4" style={{ color: 'var(--text-primary)' }}>
        داده‌ای برای نمایش وجود ندارد.
      </div>
    );
  }

  const getImageUrl = (imagePath) => {
    if (!imagePath) return "https://via.placeholder.com/150";
    if (imagePath.startsWith('http')) return imagePath;
    if (imagePath.startsWith('data:')) return imagePath; // Base64
    
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const baseUrl = apiUrl.replace('/api', '');
    return `${baseUrl}${imagePath}`;
  };

  return (
    <div className="rounded-lg shadow-lg overflow-hidden" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* ✅ موبایل */}
      <div className="grid gap-4 p-4 md:hidden">
        {filteredSubliminals.length === 0 ? (
          <div className="text-center" style={{ color: 'var(--text-secondary)' }}>
            هیچ سابلیمینالی یافت نشد.
          </div>
        ) : (
          filteredSubliminals.map((subliminal) => (
            <div
              key={subliminal._id}
              className="border rounded-lg p-4 shadow-sm"
              style={{
                backgroundColor: 'var(--card-bg)',
                borderColor: 'var(--border-color)',
              }}
            >
              <div className="flex flex-col space-y-2 text-xl">
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>عنوان:</strong> {subliminal.title || "-"}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>خلاصه:</strong>{" "}
                  {subliminal.summary ? subliminal.summary.slice(0, 50) + "..." : "-"}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>قیمت:</strong>{" "}
                  <span className="text-green-700 font-bold">
                    {subliminal.price
                      ? Number(subliminal.price).toLocaleString("fa-IR") + " تومان"
                      : "-"}
                  </span>
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>قیمت قبلی:</strong>{" "}
                  <span className="text-gray-500 line-through">
                    {subliminal.oldPrice
                      ? Number(subliminal.oldPrice).toLocaleString("fa-IR") + " تومان"
                      : "-"}
                  </span>
                </div>
                
                {/* 🔗 لینک تلگرام */}
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>لینک تلگرام:</strong>{" "}
                  {subliminal.telegramLink ? (
                    <a 
                      href={subliminal.telegramLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      🔗 مشاهده
                    </a>
                  ) : (
                    <span className="text-red-500">❌ ندارد</span>
                  )}
                </div>

                <div className="flex justify-center">
                  <img
                    src={getImageUrl(subliminal.image)}
                    alt={subliminal.title || "تصویر"}
                    className="w-24 h-24 object-cover rounded mt-2"
                    onError={(e) => (e.target.src = "https://via.placeholder.com/150")}
                  />
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>تخفیف:</strong> {subliminal.discount ? "دارد" : "ندارد"}
                </div>
              </div>
              
              {/* ✅ دکمه‌ها */}
              <div className="flex gap-2 mt-3 pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
                <button
                  onClick={() => handleEdit(subliminal)}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition text-lg font-medium"
                >
                  ویرایش
                </button>
                <button
                  onClick={() => handleDelete(subliminal)}
                  className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition text-lg font-medium"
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
              <th className="py-3 px-4 text-base sm:text-lg">عنوان</th>
              <th className="py-3 px-4 text-base sm:text-lg">خلاصه</th>
              <th className="py-3 px-4 text-base sm:text-lg">قیمت</th>
              <th className="py-3 px-4 text-base sm:text-lg">قیمت قبلی</th>
              <th className="py-3 px-4 text-base sm:text-lg">لینک تلگرام</th>
              <th className="py-3 px-4 text-base sm:text-lg">تصویر</th>
              <th className="py-3 px-4 text-base sm:text-lg">تخفیف</th>
              <th className="py-3 px-4 text-base sm:text-lg">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {filteredSubliminals.length === 0 ? (
              <tr>
                <td colSpan="8" className="text-center py-6" style={{ color: 'var(--text-secondary)' }}>
                  هیچ سابلیمینالی یافت نشد.
                </td>
              </tr>
            ) : (
              filteredSubliminals.map((subliminal) => (
                <tr
                  key={subliminal._id}
                  className="border-b hover:bg-opacity-50 transition text-2xl"
                  style={{ borderColor: 'var(--border-color)' }}
                >
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    {subliminal.title || "-"}
                  </td>
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    {subliminal.summary ? subliminal.summary.slice(0, 50) + "..." : "-"}
                  </td>
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    {subliminal.price
                      ? Number(subliminal.price).toLocaleString("fa-IR") + " تومان"
                      : "-"}
                  </td>
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    <span className="text-gray-500 line-through">
                      {subliminal.oldPrice
                        ? Number(subliminal.oldPrice).toLocaleString("fa-IR") + " تومان"
                        : "-"}
                    </span>
                  </td>
                  
                  {/* 🔗 لینک تلگرام */}
                  <td className="py-3 px-4">
                    {subliminal.telegramLink ? (
                      <a 
                        href={subliminal.telegramLink} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-sm"
                      >
                        🔗 لینک
                      </a>
                    ) : (
                      <span className="text-red-500 text-lg">ندارد</span>
                    )}
                  </td>

                  <td className="py-3 px-4">
                    <img
                      src={getImageUrl(subliminal.image)}
                      alt={subliminal.title || "تصویر"}
                      className="w-16 h-16 object-cover rounded mx-auto"
                      onError={(e) => (e.target.src = "https://via.placeholder.com/150")}
                    />
                  </td>
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    {subliminal.discount ? "دارد" : "ندارد"}
                  </td>
                  <td className="py-3 px-4 flex justify-center gap-2">
                    <button
                      onClick={() => handleEdit(subliminal)}
                      className="bg-blue-600 text-white py-1 px-3 rounded-lg hover:bg-blue-700 transition text-xl"
                    >
                      ویرایش
                    </button>
                    <button
                      onClick={() => handleDelete(subliminal)}
                      className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 text-lg font-medium transition duration-200"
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

export default SubliminalsTable;

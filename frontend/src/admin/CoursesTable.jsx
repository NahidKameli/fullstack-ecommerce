import React from "react";

const getImageUrl = (imagePath) => {
  if (!imagePath) return "https://via.placeholder.com/150";
  if (imagePath.startsWith('http')) return imagePath;
  
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const baseUrl = apiUrl.replace('/api', '');
  return `${baseUrl}${imagePath}`;
};

function CoursesTable({ filteredCourses = [], handleEdit, handleDelete }) {
  if (!filteredCourses || !Array.isArray(filteredCourses)) {
    return (
      <div className="text-center p-4" style={{ color: 'var(--text-primary)' }}>
        داده‌ای برای نمایش وجود ندارد.
      </div>
    );
  }

  return (
    <div className="rounded-lg shadow-lg overflow-hidden" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* موبایل */}
      <div className="grid gap-4 p-4 md:hidden">
        {filteredCourses.length === 0 ? (
          <div className="text-center" style={{ color: 'var(--text-secondary)' }}>
            هیچ دوره‌ای یافت نشد.
          </div>
        ) : (
          filteredCourses.map((course) => (
            <div
              key={course._id || course.id}
              className="border rounded-lg p-4 shadow-sm"
              style={{
                backgroundColor: 'var(--card-bg)',
                borderColor: 'var(--border-color)',
              }}
            >
              <div className="flex justify-center mb-3">
                <img
                  src={getImageUrl(course.image)}
                  alt={course.title || "تصویر"}
                  className="w-32 h-32 object-cover rounded-lg shadow"
                  onError={(e) => (e.target.src = "https://via.placeholder.com/150")}
                />
              </div>

              <div className="flex flex-col space-y-2 text-xl">
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>عنوان:</strong> {course.title || "-"}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>خلاصه:</strong>{" "}
                  {course.summary ? course.summary.slice(0, 50) + "..." : "-"}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>قیمت:</strong>{" "}
                  <span className="text-green-700 font-bold">
                    {course.price
                      ? Number(course.price).toLocaleString("fa-IR") + " تومان"
                      : "-"}
                  </span>
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>قیمت قبلی:</strong>{" "}
                  <span className="text-gray-800">
                    {course.oldPrice
                      ? Number(course.oldPrice).toLocaleString("fa-IR") + " تومان"
                      : "-"}
                  </span>
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>مدت‌زمان:</strong> {course.duration || "-"}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>تخفیف:</strong>{" "}
                  <span className={course.discount ? "text-orange-600 font-semibold" : ""}>
                    {course.discount ? "دارد" : "ندارد"}
                  </span>
                </div>
                
                {/* ✅ لینک‌های تلگرام - موبایل */}
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>لینک تلگرام:</strong>{" "}
                  {course.links && Array.isArray(course.links) && course.links.length > 0 ? (
                    <div className="flex flex-wrap gap-2 mt-1">
                      {course.links.map((link, idx) => (
                        <a
                          key={idx}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-1 rounded text-sm hover:bg-blue-200 transition"
                        >
                          🔗 {link.title}
                        </a>
                      ))}
                    </div>
                  ) : (
                    <span className="text-red-500"> ندارد</span>
                  )}
                </div>
              </div>

              <div className="flex gap-2 mt-3 pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
                <button
                  onClick={() => handleEdit(course)}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition text-lg font-medium"
                >
                  ویرایش
                </button>
                <button
                  onClick={() => handleDelete(course._id || course.id)}
                  className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition text-lg font-medium"
                >
                  حذف
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* دسکتاپ */}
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
              <th className="py-3 px-4 text-base sm:text-lg">مدت‌زمان</th>
              <th className="py-3 px-4 text-base sm:text-lg">تخفیف</th>
              <th className="py-3 px-4 text-base sm:text-lg">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {filteredCourses.length === 0 ? (
              <tr>
                <td colSpan="9" className="text-center py-6" style={{ color: 'var(--text-secondary)' }}>
                  هیچ دوره‌ای یافت نشد.
                </td>
              </tr>
            ) : (
              filteredCourses.map((course) => (
                <tr
                  key={course._id || course.id}
                  className="border-b hover:bg-opacity-50 transition text-2xl"
                  style={{ borderColor: 'var(--border-color)' }}
                >
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    {course.title || "-"}
                  </td>
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    {course.summary ? course.summary.slice(0, 50) + "..." : "-"}
                  </td>
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    {course.price
                      ? Number(course.price).toLocaleString("fa-IR") + " تومان"
                      : "-"}
                  </td>
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    <span className="text-gray-900">
                      {course.oldPrice
                        ? Number(course.oldPrice).toLocaleString("fa-IR") + " تومان"
                        : "-"}
                    </span>
                  </td>
                  
                  {/* ✅ لینک‌های تلگرام - دسکتاپ */}
                  <td className="py-3 px-4">
                    {course.links && Array.isArray(course.links) && course.links.length > 0 ? (
                      <div className="flex flex-col gap-1 items-center justify-center">
                        {course.links.map((link, idx) => (
                          <a
                            key={idx}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-1 rounded text-sm hover:bg-blue-200 transition whitespace-nowrap"
                          >
                            🔗 {link.title}
                          </a>
                        ))}
                      </div>
                    ) : (
                      <span className="text-red-500 text-lg md:text-xl"> ندارد</span>
                    )}
                  </td>

                  <td className="py-3 px-4">
                    <img
                      src={getImageUrl(course.image)}
                      alt={course.title || "تصویر"}
                      className="w-16 h-16 object-cover rounded mx-auto"
                      onError={(e) => (e.target.src = "https://via.placeholder.com/150")}
                    />
                  </td>
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    {course.duration || "-"}
                  </td>
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    {course.discount ? "دارد" : "ندارد"}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(course)}
                        className="bg-blue-600 text-white py-1 px-3 rounded-lg hover:bg-blue-700 transition text-xl"
                      >
                        ویرایش
                      </button>
                      <button
                        onClick={() => handleDelete(course._id || course.id)}
                        className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 text-lg font-medium transition duration-200"
                      >
                        حذف
                      </button>
                    </div>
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

export default CoursesTable;

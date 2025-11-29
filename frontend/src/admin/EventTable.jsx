function EventTable({ filteredEvents = [], handleEdit, handleDelete }) {
  // ✅ تابع کمکی برای ساخت URL کامل
  const getImageUrl = (imagePath) => {
    if (!imagePath) return "https://via.placeholder.com/150";
    if (imagePath.startsWith('http')) return imagePath;
    if (imagePath.startsWith('data:')) return imagePath; // Base64
    
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const baseUrl = apiUrl.replace('/api', '');
    return `${baseUrl}${imagePath}`;
  };

  if (!filteredEvents || !Array.isArray(filteredEvents)) {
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
        {filteredEvents.length === 0 ? (
          <div className="text-center" style={{ color: 'var(--text-secondary)' }}>
            ایونتی یافت نشد.
          </div>
        ) : (
          filteredEvents.map((event) => (
            <div
              key={event._id}
              className="border rounded-lg p-4 shadow-sm"
              style={{
                backgroundColor: 'var(--card-bg)',
                borderColor: 'var(--border-color)',
              }}
            >
              <div className="flex flex-col space-y-2 text-xl">
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>عنوان:</strong> {event.title || "-"}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>خلاصه:</strong>{" "}
                  {event.summary ? event.summary.slice(0, 60) + "..." : "-"}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>قیمت:</strong>{" "}
                  <span className="text-green-700 font-bold">
                    {event.price
                      ? Number(event.price).toLocaleString("fa-IR") + " تومان"
                      : "-"}
                  </span>
                </div>
                
                {/* 🔗 لینک تلگرام */}
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>لینک تلگرام:</strong>{" "}
                  {event.telegramLink ? (
                    <a 
                      href={event.telegramLink} 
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
                    src={getImageUrl(event.image)}
                    alt={event.title}
                    className="w-24 h-24 object-cover rounded mt-2"
                    onError={(e) => e.target.src = "https://via.placeholder.com/150"}
                  />
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  <strong>تاریخ:</strong> {event.dateDisplay || "-"}
                </div>
              </div>
              
              <div className="flex gap-2 mt-3 pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
                <button
                  onClick={() => handleEdit(event)}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition text-lg font-medium"
                >
                  ویرایش
                </button>
                <button
                  onClick={() => handleDelete(event._id)}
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
              <th className="py-3 px-4 text-base sm:text-lg">لینک تلگرام</th>
              <th className="py-3 px-4 text-base sm:text-lg">تصویر</th>
              <th className="py-3 px-4 text-base sm:text-lg">تاریخ</th>
              <th className="py-3 px-4 text-base sm:text-lg">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {filteredEvents.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-6" style={{ color: 'var(--text-secondary)' }}>
                  ایونتی یافت نشد.
                </td>
              </tr>
            ) : (
              filteredEvents.map((event) => (
                <tr
                  key={event._id}
                  className="border-b hover:bg-opacity-50 transition text-2xl"
                  style={{ borderColor: 'var(--border-color)' }}
                >
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    {event.title}
                  </td>
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    {event.summary ? event.summary.slice(0, 80) + "..." : "-"}
                  </td>
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    {event.price
                      ? Number(event.price).toLocaleString("fa-IR") + " تومان"
                      : "-"}
                  </td>
                  
                  {/* 🔗 لینک تلگرام */}
                  <td className="py-3 px-4">
                    {event.telegramLink ? (
                      <a 
                        href={event.telegramLink} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-sm"
                      >
                        🔗 لینک
                      </a>
                    ) : (
                      <span className="text-red-500 text-xl"> ندارد</span>
                    )}
                  </td>

                  <td className="py-3 px-4">
                    <img
                      src={getImageUrl(event.image)}
                      alt={event.title}
                      className="w-16 h-16 object-cover rounded mx-auto"
                      onError={(e) => e.target.src = "https://via.placeholder.com/150"}
                    />
                  </td>
                  <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>
                    {event.dateDisplay || "-"}
                  </td>
                  <td className="py-3 px-4 flex justify-center gap-2">
                    <button
                      onClick={() => handleEdit(event)}
                      className="bg-blue-600 text-white py-1 px-3 rounded-lg hover:bg-blue-700 transition text-xl"
                    >
                      ویرایش
                    </button>
                    <button
                      onClick={() => handleDelete(event._id)}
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

export default EventTable;

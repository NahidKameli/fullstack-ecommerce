import { useState, useEffect } from "react";
import EventCard from "./EventCard";
import api from "../utils/api";

function EventsGrid({
  setEventModal,
  shopCount,
  setShopCount,
  itemCounts,
  setItemCounts,
  isAuthenticated,
}) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 3;

  const fetchEvents = async (page = 1) => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get(`/events?page=${page}&limit=${limit}`);

      // ✅ لاگ دقیق هر ایونت
      console.log("\n📥 Events received from API:");
      response.data.events.forEach((event, i) => {
        console.log(`Event ${i + 1}:`, {
          title: event.title,
          date: event.date,
          dateDisplay: event.dateDisplay,
          dateType: typeof event.date,
          parsedDate: new Date(event.date),
          isExpired: new Date(event.date) < new Date()
        });
      });

      setEvents(response.data.events || response.data.data || []);
      setTotalPages(response.data.totalPages || 1);
      setCurrentPage(page);
    } catch (err) {
      console.error("❌ Error fetching events:", err);
      setError(err.response?.data?.message || "خطا در دریافت رویدادها");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents(1);
  }, []);

  if (loading) {
    return (
      <section className="my-12">
        <h2 className="text-4xl md:text-5xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-bold text-center mb-8">
          کالکشن دورهمی‌ها
        </h2>
        <div className="flex justify-center items-center h-64">
          <div className="text-xl">در حال بارگذاری رویدادها...</div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="my-12">
        <h2 className="text-4xl md:text-5xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-bold text-center mb-8">
          کالکشن دورهمی‌ها
        </h2>
        <div className="flex justify-center items-center h-64">
          <div className="text-red-500 text-xl">{error}</div>
        </div>
      </section>
    );
  }

  return (
    <section className="my-12">
      <h2 className="text-4xl md:text-5xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-bold text-center mb-8">
          کالکشن دورهمی‌ها
        </h2>

      <EventCard
        events={events}
        setEventModal={setEventModal}
        shopCount={shopCount}
        setShopCount={setShopCount}
        itemCounts={itemCounts}
        setItemCounts={setItemCounts}
        isAuthenticated={isAuthenticated}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-8">
          <button
            onClick={() => fetchEvents(Math.max(1, currentPage - 1))}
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
              onClick={() => fetchEvents(page)}
              className={`px-3 py-2 rounded-lg text-xl transition ${page === currentPage
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 hover:bg-gray-300"
                }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => fetchEvents(Math.min(totalPages, currentPage + 1))}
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
    </section>
  );
}

export default EventsGrid;

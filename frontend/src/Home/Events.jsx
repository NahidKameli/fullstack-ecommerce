import React from "react";
import { Link } from "react-router-dom";

const events = [
  {
    id: 1,
    title: "دورهمی ماه آبان",
    sumary: "دورهمی عشاق در شهر تاریخی یزد",
    day: "8",
    month: "آبان",
    location: "یزد",
  },
  {
    id: 2,
    title: "دورهمی ماه آذر",
    sumary: "دورهمی عشاق در شهر زیبای تبریز",
    day: "9",
    month: "آذر",
    location: "تبریز",
  },
];

const Events = () => {
  return (
    <section className="py-14 px-4 md:px-6 lg:px-20">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl sm:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-pink-600 dark:from-orange-400 dark:to-pink-400 font-extrabold text-center mb-16">
          دورهمی‌های آینده
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {events.map((event, index) => (
            <div
              key={event.id}
              className="group flex flex-col md:flex-row bg-white dark:bg-gray-800 shadow-2xl rounded-2xl overflow-hidden transition-all duration-500 hover:shadow-orange-500/20 hover:-translate-y-2 animate-[fadeIn_0.8s_ease]"
              style={{ animationDelay: `${index * 0.2}s` }}
            >
              {/* تاریخ */}
              <div className="bg-gradient-to-br from-orange-500 to-pink-600 dark:from-orange-600 dark:to-pink-700 text-center flex flex-row md:flex-col items-center justify-center gap-3 md:gap-2 p-4 md:p-6 md:w-44 group-hover:scale-105 transition-transform duration-500">
                <div className="text-3xl">📅</div>
                <div className="text-5xl font-extrabold text-white drop-shadow-lg">{event.day}</div>
                <div className="text-2xl text-white/90 font-medium">{event.month}</div>
              </div>

              {/* محتوا */}
              <div className="flex-1 p-6 text-right flex flex-col justify-between">
                <div>
                  <h3 className="text-3xl font-bold mb-3 text-orange-600 dark:text-orange-400 group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors duration-300">
                    {event.title}
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300 text-2xl mb-4 leading-relaxed">
                    {event.sumary}
                  </p>
                  <p className="text-gray-600 dark:text-gray-400 text-2xl mb-6 flex items-center gap-2">
                    <span className="text-2xl">📍</span>
                    {event.location}
                  </p>
                </div>

                <Link to="/eventsPage" className="w-full md:w-auto">
                  <button className="bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700
                   dark:from-orange-700 dark:to-pink-700 dark:hover:from-orange-800 dark:hover:to-pink-800
                    text-white text-2xl font-bold w-full px-6 py-3 rounded-xl shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300">
                    ثبت نام
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Events;

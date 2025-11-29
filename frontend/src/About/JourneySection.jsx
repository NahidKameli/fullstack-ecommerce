import React from 'react';

function JourneySection() {
  return (
    <section className="bg-gradient-to-br from-purple-100 via-pink-100 to-orange-100 py-20 px-6 text-center animate-[fadeIn_0.7s_ease]">
      
      {/* آیکون */}
      <span className="text-6xl mb-6 block">🚀</span>

      {/* هدر */}
      <h2 className="text-3xl sm:text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
        به سفر خود با ما ادامه دهید
      </h2>

      {/* توضیحات */}
      <p className="max-w-3xl mx-auto text-gray-700 dark:text-gray-300 text-2xl sm:text-3xl mb-10 leading-relaxed">
        اکنون که با رسالت و ماموریت ما آشنا شدید، به شما پیشنهاد می‌کنیم به صفحه اصلی بازگردید و سفر خود را آغاز کنید.
      </p>

      {/* دکمه بازگشت */}
      <a
        href="/"
        className="inline-block bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white px-10 py-4 text-xl sm:text-2xl rounded-2xl font-medium shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95"
      >
        🏠 بازگشت به صفحه اصلی
      </a>

      {/* بخش اضافی */}
      <div className="mt-16 max-w-4xl mx-auto grid gap-6 sm:grid-cols-3">
        <div className="bg-white dark:bg-gray-800 border-2 border-blue-200 dark:border-blue-700 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
          <span className="text-4xl mb-3 block">🎵</span>
          <h4 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">سابلیمینال‌ها</h4>
          <p className="text-gray-600 dark:text-gray-400 text-2xl">مانتراهای قدرتمند </p>
        </div>

        <div className="bg-white dark:bg-gray-800 border-2 border-purple-200 dark:border-purple-700 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
          <span className="text-4xl mb-3 block">🎓</span>
          <h4 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">دوره‌ها</h4>
          <p className="text-gray-600 dark:text-gray-400 text-2xl">آموزش‌های تخصصی و کاربردی</p>
        </div>

        <div className="bg-white dark:bg-gray-800 border-2 border-pink-200 dark:border-pink-700 rounded-xl p-6 hover:shadow-lg transition-all duration-300">
          <span className="text-4xl mb-3 block">🎉</span>
          <h4 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">رویدادها</h4>
          <p className="text-gray-600 dark:text-gray-400 text-2xl">جلسات و کارگاه‌های گروهی</p>
        </div>
      </div>
    </section>
  );
}

export default JourneySection;

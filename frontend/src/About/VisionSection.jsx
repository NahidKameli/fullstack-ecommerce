import React from 'react';
import { Link } from 'react-router-dom';

function VisionSection() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-16">
      <div className="grid gap-8 md:grid-cols-2">
        
        {/* کارت 1: جستجوی حقیقت */}
        <div className="group gradient-animate border-2 border-yellow-300 dark:border-yellow-600 rounded-2xl shadow-lg p-8 text-center bg-gradient-to-r from-yellow-100 via-green-100 to-green-300 dark:from-yellow-900/30 dark:via-green-900/30 dark:to-green-700/30 hover:shadow-2xl hover:scale-[1.03] transition-all duration-300 animate-[fadeIn_0.5s_ease]">
          <span className="text-5xl mb-4 block">🔍</span>
          <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-950 dark:text-white mb-4">
            جستجوی حقیقت
          </h3>
          <p className="text-black text-lg md:text-2xl mb-6 leading-relaxed">
            ما شما را در جستجوی حقیقت عمیق و ابعاد پنهان وجود راهنمایی می‌کنیم.
          </p>
          <Link 
            to="/articlePage"
            className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl text-xl font-medium shadow-md hover:shadow-xl transition-all duration-300 transform group-hover:scale-105"
          >
            📚 بیشتر بدانید
          </Link>
        </div>

        {/* کارت 2: رشد و تکامل */}
        <div className="group gradient-animate border-2 border-yellow-300 dark:border-yellow-600 rounded-2xl shadow-lg p-8 text-center bg-gradient-to-r from-yellow-100 via-green-100 to-green-300 dark:from-yellow-900/30 dark:via-green-900/30 dark:to-green-700/30 hover:shadow-2xl hover:scale-[1.03] transition-all duration-300 animate-[fadeIn_0.6s_ease]">
          <span className="text-5xl mb-4 block">🌱</span>
          <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-950 dark:text-white mb-4">
            رشد و تکامل
          </h3>
          <p className="text-black text-lg md:text-2xl mb-6 leading-relaxed">
            از طریق دوره‌ها و کارگاه‌های ما مسیر رشد و تکامل خود را بیابید.
          </p>
          <Link 
            to="/coursePage"
            className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-3 rounded-xl text-xl font-medium shadow-md hover:shadow-xl transition-all duration-300 transform group-hover:scale-105"
          >
            📖 بیشتر بدانید
          </Link>
        </div>

      </div>
    </section>
  );
}

export default VisionSection;

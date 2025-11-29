import React from 'react';

function NumbersSection() {
  return (
    <section className="bg-gradient-to-br from-purple-100 via-pink-100 to-orange-100 py-16 my-8">
      <div className="max-w-6xl mx-auto px-6 text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-purple-700 to-pink-600 bg-clip-text text-transparent">
          رمز و راز اعداد: بیداری معنوی
        </h2>
        <p className="text-gray-700 text-2xl mb-12">اعدادی که معنای عمق دارند</p>

        <div className="grid md:grid-cols-2 gap-12">
          {/* عدد 313 */}
          <div className="group bg-white rounded-3xl p-10 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105 border-2 border-purple-200">
            <p className="gradient-text text-7xl font-bold pt-2 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-6 group-hover:scale-110 transition-transform duration-300">
              313
            </p>
            <p className="text-gray-950 text-xl leading-relaxed">
              نماد بیداری درونی و تحول معنوی
            </p>
          </div>

          {/* عدد 963 */}
          <div className="group bg-white rounded-3xl p-10 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105 border-2 border-pink-200">
            <p className="gradient-text-red text-7xl font-bold pt-2 bg-gradient-to-r from-pink-600 to-orange-600 bg-clip-text text-transparent mb-6 group-hover:scale-110 transition-transform duration-300">
              963
            </p>
            <p className="text-gray-950 text-xl leading-relaxed">
              نماد هماهنگی کیهانی و اتصال به حقیقت
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default NumbersSection;

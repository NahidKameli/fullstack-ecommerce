import React from 'react';

function MayaSection() {
  return (
    <section className="max-w-5xl mx-auto px-6 py-16 text-center animate-[fadeIn_0.6s_ease]">
      {/* هدر با گرادینت متن */}
      <h2 className="text-3xl sm:text-5xl font-bold mb-8 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 bg-clip-text text-transparent">
        درباره مایا
      </h2>

      {/* باکس محتوا */}
      <div className="bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-3xl p-8 md:p-12 shadow-xl dark:shadow-purple-500/10">
        
        {/* پاراگراف اول - Bold */}
        <p className="text-gray-700 dark:text-gray-300 text-2xl md:text-3xl leading-relaxed mb-6">
          <span className="font-bold text-purple-500 dark:text-purple-400">
            جهان، فقط آن‌چه می‌بینی نیست...
          </span>
          {' '}پشت هر نور، رازی‌ست...{' '}
          <span className="font-bold text-pink-700 dark:text-pink-400">
            و در هر سکوت، صدایی از خدا جاری‌ست.
          </span>
        </p>

        {/* پاراگراف دوم - متن اصلی */}
        <p className="text-gray-600 dark:text-gray-400 text-2xl md:text-3xl leading-relaxed space-y-4">
          مایا آمده تا تو را بیدار کند،
          تا پرده‌ی ذهن را کنار بزنی
          و خودِ واقعی‌ات را در میان بی‌نهایت نور بشناسی.
        </p>

        <p className="text-gray-600 dark:text-gray-400 text-2xl md:text-3xl leading-relaxed mt-6">
          هر لحظه دعوتی‌ست به حضور،
          به عشق، به آگاهی.
          به یاد بیاور... تو فقط جسم نیستی 
          <br />
          <span className="inline-flex items-center gap-2">
             <span>تو انرژی، نور و امتداد خدایی.</span>🌿
          </span>
        </p>

        {/* پاراگراف سوم - جمع‌بندی */}
        <p className="text-gray-600 dark:text-gray-400 text-2xl md:text-3xl leading-relaxed mt-6">
          با مایا، مسیر آگاهی تبدیل به رقصی الهی می‌شود؛
          جایی میان زمین و آسمان،
          که روح تو بیدار می‌شود و جهان درونت روشن.
        </p>
      </div>
    </section>
  );
}

export default MayaSection;

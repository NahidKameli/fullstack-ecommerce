function EventsHero() {
  return (
    <section className="relative bg-gradient-to-r from-blue-400 to-blue-500 text-white text-center rounded-3xl overflow-hidden shadow-2xl mb-12">
      <div className="absolute inset-0">
        <img
          src="/assets/photo_2025-11-07_11-21-27.jpg"
          alt="hero background"
          className="w-full h-full object-cover opacity-30"
        />
      </div>
      <div className="relative z-10 py-20 md:py-28 px-6">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 drop-shadow-lg">
          دورهمی‌ها و کارگاه‌های ماما مایا
        </h1>
        <p className="text-xl md:text-3xl max-w-3xl mx-auto font-light">
          سفری به اعماق خود و جهان هستی ✨
        </p>
      </div>
    </section>
  );
}

export default EventsHero;

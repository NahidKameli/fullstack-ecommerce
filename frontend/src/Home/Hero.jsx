import React, { useState, useEffect } from "react";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import universe from "/assets/4k-universe.jpg";
import maya from "/assets/IMG_20251021_092313_640.JPG";
import numbers from "/assets/numbers.png";
import { Link } from "react-router-dom";

function Hero() {
  const slides = [
    {
      id: 1,
      title: "سفر خود را به سوی بیداری آغاز کنید",
      desc: "در عمق ناشناخته‌ها غرق شوید و آرامش روح خود را کشف کنید",
      img: universe,
      btn1: "ورود به دوره‌ها",
      btn2: "مطالعه مقالات",
      link1: "/coursePage",
      link2: "/articlePage",
      showNumbers: true,
    },
    {
      id: 2,
      title: "دوره اصلی و حقیقی مایا",
      desc: "ما اینجاییم تا تورو به اصل خودت یعنی ( خودآ ) وصل کنیم",
      img: maya,
      btn1: "ثبت‌نام دوره",
      btn2: false,
      link1: "/courseDetail/1",
      showNumbers: false,
    },
    {
      id: 3,
      title: "رمزگشایی اعداد",
      desc: "درک معنای 313 و 963 در مسیر معنوی شما",
      img: numbers,
      btn1: "مطالعه بیشتر",
      btn2: false,
      showNumbers: false,
    },
  ];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [shoot, setShoot] = useState(false);
  const totalSlides = slides.length;

  // ستاره دنباله‌دار
  useEffect(() => {
    const interval = setInterval(() => {
      setShoot(true);
      setTimeout(() => setShoot(false), 1000);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // حرکت خودکار اسلاید
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }, 10000);
    return () => clearInterval(interval);
  }, [totalSlides]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % totalSlides);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);

  return (
    <section className="hero relative w-full h-[75vh] sm:h-[70vh] md:h-[80vh] overflow-hidden rounded-3xl shadow-2xl">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute top-0 left-0 w-full h-full transition-all duration-1000 ease-in-out ${
            index === currentSlide ? "opacity-100 scale-100 z-10" : "opacity-0 scale-95 z-0"
          }`}
        >
          <img
            src={slide.img}
            alt={slide.title}
            className={`w-full h-full object-cover transition-all duration-700 ${
              slide.id === 2 ? "md:object-[center_30%]" : "object-center"
            } ${index === currentSlide ? "scale-105" : "scale-100"}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent z-0"></div>

          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center px-4 animate-[fadeIn_1s_ease]">
            {slide.showNumbers && (
              <div className="mb-6 flex flex-col items-center relative">
                <div className={`shooting-star mt-10 ${shoot ? "active" : ""}`}></div>
                <p className="text1 text-4xl sm:text-6xl md:text-8xl font-bold mb-3 pt-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 drop-shadow-2xl animate-pulse">
                  963
                </p>
                <p className="text2 text-4xl sm:text-6xl md:text-8xl pt-2 text-transparent bg-clip-text
                 bg-gradient-to-r from-purple-400 to-pink-500 drop-shadow-2xl animate-pulse">
                  313
                </p>
              </div>
            )}
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold mb-6 text-white drop-shadow-2xl leading-tight">
              {slide.title}
            </h1>
            <p className="text-xl sm:text-2xl md:text-3xl mb-8 text-white/90 drop-shadow-lg max-w-3xl leading-relaxed">
              {slide.desc}
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link to={slide.link1}>
                <button className="bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white px-8 py-3 text-lg sm:text-xl md:text-2xl rounded-xl cursor-pointer shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 w-full sm:w-auto font-bold">
                  {slide.btn1}
                </button>
              </Link>
              {slide.btn2 && (
                <Link to={slide.link2}>
                  <button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-3 text-lg sm:text-xl md:text-2xl rounded-xl cursor-pointer shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 w-full sm:w-auto font-bold">
                    {slide.btn2}
                  </button>
                </Link>
              )}
            </div>
          </div>
        </div>
      ))}

      {/* فلش‌ها */}
      <button
        onClick={prevSlide}
        className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-4 md:p-4 rounded-full hover:bg-white/30 transition-all duration-300 z-20 hover:scale-110 shadow-lg"
      >
        <FaArrowLeft size={24} />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-6 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-4 md:p-4 rounded-full hover:bg-white/30 transition-all duration-300 z-20 hover:scale-110 shadow-lg"
      >
        <FaArrowRight size={24} />
      </button>

      {/* بولت‌ها */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-20">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentSlide(i)}
            className={`h-3 cursor-pointer rounded-full transition-all duration-300 ${
              currentSlide === i ? "bg-white w-12" : "bg-white/50 w-3 hover:bg-white/70"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

export default Hero;

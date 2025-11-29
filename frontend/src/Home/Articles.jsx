import React from "react";
import { Link } from "react-router-dom";

const articles = [
  {
    id: 1,
    title: "بیداری معنوی و چالش‌های آن",
    date: "۱۴۰۲/۰۷/۱۹",
    img: "public/assets/merkaba.jpg",
  },
  {
    id: 2,
    title: "متعادل‌سازی در زندگی روزمره",
    date: "۱۴۰۲/۰۷/۲۰",
    img: "public/assets/spiritual.jpg",
  },
  {
    id: 3,
    title: "اعداد فرشته 313 و 963",
    date: "۱۴۰۲/۰۷/۲۱",
    img: "public/assets/numbers.png",
  },
];

const Articles = () => {
  return (
    <section className="py-6 md:py-16 px-4 sm:px-6 lg:px-20">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12 text-blue-600">
          مقالات اخیر
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {articles.map((article) => (
            <div
              key={article.id}
              className="bg-white shadow-lg rounded-xl overflow-hidden border hover:shadow-2xl transition flex flex-col"
            >
              <img
                src={article.img}
                alt={article.title}
                className="w-full h-48 sm:h-56 md:h-60 object-cover"
              />

              <div className="p-4 text-right flex flex-col flex-1">
                <h3 className="font-bold text-xl sm:text-2xl mb-2 text-blue-600">
                  {article.title}
                </h3>

                <div className="flex justify-between items-center mb-3">
                  <p className="text-gray-500 text-xl sm:text-2xl">{article.date}</p>
                  <p className="text-white hover:text-blue-500 text-xl transition">963</p>
                </div>

                <div className="flex justify-between items-center mt-auto">
                  <Link
                    to={`/article/${article.id}`}
                    className="text-blue-500 text-xl md:text-2xl hover:bg-blue-700 hover:text-white px-2 py-1 rounded-lg transition"
                  >
                    مطالعه بیشتر
                  </Link>
                  <p className="text-white hover:text-blue-500 text-xl transition">313</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Articles;

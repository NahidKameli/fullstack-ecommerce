import { courses } from "../courses.js";
import { Link } from "react-router-dom";

const Courses = () => {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-20 dark:from-gray-900 dark:to-gray-800">
      <h2 className="text-4xl sm:text-5xl font-extrabold text-center mb-16 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
        دوره‌های برجسته
      </h2>

      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map((course, index) => (
            <div
              key={course.id}
              className="group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col opacity-0 animate-fadeIn backdrop-blur-sm"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="relative w-full h-64 overflow-hidden">
                <img
                  src={course.img}
                  alt={course.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </div>

              <div className="p-6 text-right flex flex-col flex-1">
                <h3 className="font-bold text-3xl mb-4 text-blue-700 dark:text-blue-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors duration-300">
                  {course.title}
                </h3>

                <p className="text-gray-700 dark:text-gray-300 text-2xl mb-6 flex-1 leading-relaxed">
                  {course.desc}
                </p>

                <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
                  <p className="text-blue-700 dark:text-blue-400 text-3xl font-extrabold">
                    {course.price} تومان
                  </p>
                  
                  {/* اعداد پنهان - با Hover نمایش */}
                  <div className="flex gap-4 relative">
                    <div className="relative group/number">
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 text-2xl font-bold opacity-0 group-hover:opacity-100 transition-all duration-500 cursor-default filter group-hover:drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]">
                        963
                      </span>
                      <div className="absolute -inset-2 bg-purple-500/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></div>
                    </div>
                    
                    <div className="relative group/number">
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-orange-500 text-2xl font-bold opacity-0 group-hover:opacity-100 transition-all duration-500 cursor-default filter group-hover:drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]">
                        313
                      </span>
                      <div className="absolute -inset-2 bg-pink-500/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></div>
                    </div>
                  </div>
                </div>

                <Link to="/coursePage" className="w-full">
                  <button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 dark:from-blue-700 dark:to-purple-700 dark:hover:from-blue-800 dark:hover:to-purple-800 text-white py-3 rounded-xl text-2xl font-bold shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300">
                    مشاهده جزئیات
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

export default Courses;

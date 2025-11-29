import { FaInstagram, FaTelegram } from "react-icons/fa";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="relative mt-16 backdrop-blur-xl bg-gradient-to-r from-blue-500/95 via-blue-400/95 to-blue-300/95 dark:from-blue-900/95 dark:via-blue-800/95 dark:to-blue-700/95 text-white shadow-2xl border-t border-white/20">
      <div className="max-w-6xl mx-auto py-10 px-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-8">
          {/* لینک‌های سریع */}
          <div>
            <h3 className="font-bold text-3xl md:text-4xl mb-4 text-white drop-shadow-lg">
              لینک‌های سریع
            </h3>
            <ul className="space-y-3 text-2xl md:text-3xl">
              <li>
                <Link to="/" className="hover:text-blue-500 hover:translate-x-2 transition-all duration-300 inline-block">
                  خانه
                </Link>
              </li>
              <li>
                <Link to="/coursePage" className="hover:text-blue-500 hover:translate-x-2 transition-all duration-300 inline-block">
                  دوره‌ها
                </Link>
              </li>
              <li>
                <Link to="/eventsPage" className="hover:text-blue-500 hover:translate-x-2 transition-all duration-300 inline-block">
                  رویدادها
                </Link>
              </li>
              <li>
                <Link to="/subPage" className="hover:text-blue-500 hover:translate-x-2 transition-all duration-300 inline-block">
                  سابلیمینال
                </Link>
              </li>
              <li>
                <Link to="/articlePage" className="hover:text-blue-500 hover:translate-x-2 transition-all duration-300 inline-block">
                  مقالات
                </Link>
              </li>
            </ul>
          </div>

          {/* قوانین */}
          <div>
            <h3 className="font-bold text-3xl md:text-4xl mb-4 text-white drop-shadow-lg">
              قوانین
            </h3>
            <ul className="space-y-3 text-2xl md:text-3xl">
              <li>
                <Link to="/terms" className="hover:text-blue-500 hover:translate-x-2 transition-all duration-300 inline-block">
                  شرایط استفاده
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-blue-500 hover:translate-x-2 transition-all duration-300 inline-block">
                  سیاست حریم خصوصی
                </Link>
              </li>
            </ul>
          </div>

          {/* ارتباط */}
          <div>
            <h3 className="font-bold text-3xl md:text-4xl mb-4 text-white drop-shadow-lg">
              ارتباط
            </h3>
            <ul className="space-y-3 text-2xl md:text-3xl">
              <li>
                <Link to="/contactPage" className="hover:text-blue-500 hover:translate-x-2 transition-all duration-300 inline-block">
                  تماس با ما
                </Link>
              </li>
              <li>
                <Link to="/aboutPage" className="hover:text-blue-500 hover:translate-x-2 transition-all duration-300 inline-block">
                  درباره ما
                </Link>
              </li>
              <li className="flex gap-4 mt-6">
                <a
                  href="https://www.instagram.com/angel_happiiness/?hl=en"
                  className="p-2 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm hover:scale-110 transition-all duration-300"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaInstagram size={28} />
                </a>
                <a
                  href="https://t.me/Faraa4444"
                  className="p-2 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm hover:scale-110 transition-all duration-300"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaTelegram size={28} />
                </a>
              </li>
            </ul>
          </div>

          {/* 🔹 اینماد (سمت چپ) */}
          <div className="flex flex-col items-center sm:items-start">
            <h3 className="font-bold text-3xl md:text-4xl mb-4 text-white drop-shadow-lg">
              نماد اعتماد
            </h3>
            <a
              referrerPolicy="origin"
              target="_blank"
              rel="noopener noreferrer"
              href="https://trustseal.enamad.ir/?id=XXXXXX&Code=YYYYYY"
              className="hover:scale-105 transition-transform duration-300"
            >
              <img
                referrerPolicy="origin"
                src="https://trustseal.enamad.ir/logo.aspx?id=XXXXXX&Code=YYYYYY"
                alt="اینماد"
                className="w-28 h-28 md:w-32 md:h-32 rounded-lg shadow-lg"
              />
            </a>
          </div>
        </div>

        {/* کپی‌رایت */}
        <div className="mt-10 pt-6 border-t border-white/30 text-center">
          <p className="text-xl md:text-2xl text-white/90 drop-shadow-md">
            © 2025 تمامی حقوق این سایت متعلق به آنجل هپینس می‌باشد
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

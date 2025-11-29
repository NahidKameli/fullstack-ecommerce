import { useEffect, useState } from 'react'
import { quotes } from "./quotes.js";
import { FaMoon, FaSun } from 'react-icons/fa';

function Quote() {
    const [quoteIndex, setQuoteIndex] = useState(0);
    const [fade, setFade] = useState(true);

    useEffect(() => {
        const intervalId = setInterval(() => {
            setFade(false); // شروع Fade Out
            setTimeout(() => {
                setQuoteIndex((prev) => (prev + 1) % quotes.length);
                setFade(true); // شروع Fade In
            }, 500);
        }, 13000);
        return () => clearInterval(intervalId);
    }, []);

    const [darkMode, setDarkMode] = useState(
        localStorage.getItem("darkMode") === "true"
    );

    useEffect(() => {
        const root = document.documentElement;
        if (darkMode) {
            root.classList.add("dark");
        } else {
            root.classList.remove("dark");
        }
        localStorage.setItem("darkMode", darkMode);
    }, [darkMode]);

    return (
        <div className="mt-2 md:mt-8 mb-2 px-4 sm:px-10 flex justify-between items-start gap-4">
            {/* بخش جمله */}
            <div 
                className={`flex-1 text-right transition-all duration-500 ${
                    fade ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
                }`}
            >
                <p className="text-blue-700 italic text-lg sm:text-xl md:text-2xl font-medium leading-relaxed">
                    "{quotes[quoteIndex]}"
                </p>
            </div>

            {/* دکمه Dark Mode */}
            <button
                onClick={() => setDarkMode(!darkMode)}
                className="flex items-center justify-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 dark:from-blue-700 dark:to-purple-800 hover:shadow-xl hover:scale-105 transition-all duration-300 group"
                aria-label="تغییر حالت تاریک/روشن"
            >
                {darkMode ? (
                    <FaSun 
                        size={22} 
                        className="text-yellow-300 group-hover:rotate-180 transition-transform duration-500" 
                    />
                ) : (
                    <FaMoon 
                        size={22} 
                        className="text-white group-hover:-rotate-12 transition-transform duration-500" 
                    />
                )}
                <span className="hidden sm:inline text-white font-medium text-base">
                    {darkMode ? "روشن" : "تاریک"}
                </span>
            </button>
        </div>
    )
}

export default Quote

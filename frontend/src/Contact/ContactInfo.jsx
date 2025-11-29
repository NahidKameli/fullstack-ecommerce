import React from "react";
import { FaTelegram } from "react-icons/fa";

export default function ContactInfo() {
    return (
        <div className="space-y-4 text-gray-700 text-base md:text-xl">
            <p className="flex items-center gap-2">
                <span className="text-blue-700">ایمیل</span>
                madadidonya79@gmail.com
            </p>
            <p className="flex items-center gap-2">
                <span className="text-blue-700">آیدی تلگرام</span>
                <a href="https://t.me/Faraa4444" className="hover:text-blue-600"><FaTelegram size={24} /></a>
            </p>
        </div>
    );
}

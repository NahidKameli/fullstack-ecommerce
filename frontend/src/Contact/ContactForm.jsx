import React, { useState } from "react";
import api from "../utils/api"; // ✅ از api استفاده کن

function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: ""
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const maxLength = { name: 30, email: 60, message: 450 };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // پاک کردن خطا هنگام تایپ
    if (error) setError(null);
    if (success) setSuccess(false);
  };

  const contactHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    // اعتبارسنجی
    const { name, email, message } = formData;
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("لطفاً همه فیلدها را پر کنید.");
      setLoading(false);
      return;
    }

    // بررسی فرمت ایمیل
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("لطفاً ایمیل معتبر وارد کنید.");
      setLoading(false);
      return;
    }

    try {
      // ✅ استفاده از api
      await api.post("/contacts", {
        name: name.trim(),
        email: email.trim(),
        subject: "پیام از سایت", 
        message: message.trim()
      });

      setSuccess(true);
      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      console.error("❌ Contact error:", error);
      setError(error.response?.data?.message || "خطا در ارسال پیام. لطفاً دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (fieldName) => `
    w-full px-4 py-2 text-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500
    ${error && !formData[fieldName] ? "border-red-500 border-2" : "border border-gray-300"}
    ${success ? "border-green-500 border-2" : ""}
  `;

  const remainingChars = (value, max) => max - value.length;

  return (
    <form onSubmit={contactHandler} className="space-y-4 w-full text-base sm:text-lg md:text-xl">
      {/* نام */}
      <div>
        <label className="block text-gray-700 mb-2">
          نام <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          maxLength={maxLength.name}
          className={inputClass('name')}
          disabled={loading}
        />
       
      </div>

      {/* ایمیل */}
      <div>
        <label className="block text-gray-700 mb-2">
          ایمیل <span className="text-red-500">*</span>
        </label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          maxLength={maxLength.email}
          className={inputClass('email')}
          disabled={loading}
        />
      </div>

      {/* پیام */}
      <div>
        <label className="block text-gray-700 mb-2">
          پیام <span className="text-red-500">*</span>
        </label>
        <textarea
          rows="4"
          name="message"
          value={formData.message}
          onChange={handleChange}
          maxLength={maxLength.message}
          className={inputClass('message')}
          disabled={loading}
        ></textarea>
        <p className="text-lg text-gray-500 mt-1">
          {remainingChars(formData.message, maxLength.message)} کاراکتر باقی‌مانده
        </p>
      </div>

      {/* دکمه ارسال */}
      <button
        type="submit"
        disabled={loading}
        className={`w-full py-4 rounded-xl font-medium text-xl md:text-2xl shadow-lg transition-all duration-300 transform ${
          loading
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 hover:from-blue-700 hover:via-cyan-700 hover:to-teal-700 text-white hover:shadow-xl hover:scale-[1.02] active:scale-95"
        }`}
      >
        {loading ? "در حال ارسال..." : "ارسال پیام"}
      </button>

      {/* پیام‌های وضعیت */}
      {success && (
        <div className="text-center text-green-600 text-lg bg-green-50 p-3 rounded-lg">
 پیام شما با موفقیت ارسال شد!           
        </div>
      )}
      
      {error && (
        <div className="text-center text-red-600 text-lg bg-red-50 p-3 rounded-lg">
          ❌ {error}
        </div>
      )}
    </form>
  );
}

export default ContactForm;

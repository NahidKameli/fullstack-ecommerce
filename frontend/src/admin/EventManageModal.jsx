import React from "react";
import jalaali from 'jalaali-js';
import { FaTelegramPlane, FaTrash } from "react-icons/fa";

function EventManageModal({
  formData,
  setFormData,
  isModalOpen,
  setIsModalOpen,
  editId,
  modalError,
  handleSubmit,
  handleFileChange,
}) {
  const getImageUrl = (imagePath) => {
    if (!imagePath) return "https://via.placeholder.com/150";
    if (imagePath.startsWith('http')) return imagePath;
    if (imagePath.startsWith('data:')) return imagePath;

    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
    const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
    return `${baseUrl}${cleanPath}`;
  };

  const convertToGregorian = (jalaliDate) => {
    if (!jalaliDate) return "";
    try {
      const parts = jalaliDate.replace(/\//g, '-').split('-');
      if (parts.length !== 3) return "";

      const [jy, jm, jd] = parts.map(p => parseInt(p));

      if (!jy || !jm || !jd) {
        console.warn("⚠️ Invalid Jalali date parts");
        return "";
      }

      const { gy, gm, gd } = jalaali.toGregorian(jy, jm, jd);
      const gregorianDate = new Date(Date.UTC(gy, gm - 1, gd, 12, 0, 0));

      console.log("📅 Date conversion:", {
        jalali: jalaliDate,
        gregorian: gregorianDate.toISOString(),
      });

      return gregorianDate.toISOString();
    } catch (error) {
      console.error("❌ خطا در تبدیل تاریخ شمسی:", error);
      return "";
    }
  };

  // ✅ حذف useEffect - دیگه نیازی نیست!

  const handleDateChange = (e) => {
    const jalaliDate = e.target.value;
    const isoDate = convertToGregorian(jalaliDate);

    setFormData((prev) => ({
      ...prev,
      dateDisplay: jalaliDate,
      date: isoDate || prev.date,
    }));
  };

  const onSubmitHandler = (e) => {
    e.preventDefault();

    console.log("🔍 Form Data before submit:", {
      date: formData.date,
      dateDisplay: formData.dateDisplay,
      capacity: formData.capacity,
      registeredCount: formData.registeredCount,
    });

    if (formData.dateDisplay && !formData.date) {
      console.log("⚠️ Converting dateDisplay to date...");
      const convertedDate = convertToGregorian(formData.dateDisplay);
      if (convertedDate) {
        setFormData(prev => ({ ...prev, date: convertedDate }));
        setTimeout(() => handleSubmit(e), 100);
        return;
      } else {
        console.error("❌ Date conversion failed!");
        return;
      }
    }

    if (!formData.date) {
      console.error("❌ No date available!");
      return;
    }

    console.log("📤 Submitting event:", formData);

    handleSubmit(e);
  };

  if (!isModalOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && setIsModalOpen(false)}
    >
      <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-6 text-center">
          {editId ? "ویرایش ایونت" : "افزودن ایونت"}
        </h3>

        <form onSubmit={onSubmitHandler} className="space-y-4 text-2xl">
          {/* عنوان */}
          <div>
            <label className="block text-gray-700 mb-1">
              عنوان <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title || ""}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="عنوان ایونت"
              className="w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300"
              required
            />
          </div>

          {/* خلاصه */}
          <div>
            <label className="block text-gray-700 mb-1">
              خلاصه <span className="text-red-500">*</span>
            </label>
            <textarea
              rows="3"
              value={formData.summary || ""}
              onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
              placeholder="خلاصه ایونت"
              className="w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300"
              required
            />
          </div>

          {/* توضیحات */}
          <div>
            <label className="block text-gray-700 mb-1">
              توضیحات <span className="text-red-500">*</span>
            </label>
            <textarea
              rows="6"
              value={formData.description || ""}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="توضیحات کامل"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* قیمت */}
          <div>
            <label className="block text-gray-700 mb-1">
              قیمت (تومان) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.price || ""}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              placeholder="مثلاً 7000000"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              min="0"
              required
            />
          </div>

          {/* 🔗 لینک تلگرام */}
          <div>
            <label className="block text-gray-700">
              🔗 لینک تلگرام
            </label>
            <input
              type="url"
              value={formData.telegramLink || ''}
              onChange={(e) => {
                setFormData({ ...formData, telegramLink: e.target.value });
              }}
              placeholder="https://t.me/your-channel-or-group"
              className="w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300 direction-ltr text-left"
              dir="ltr"
            />
            <p className="text-lg text-gray-500 mt-1">
              💡 لینک کانال یا گروه تلگرام مربوط به این سابلیمینال
            </p>

            {/* ✅ کادر نمایش لینک فعلی با دکمه حذف */}
            {formData.telegramLink && (
              <div className="mt-3 p-3 bg-blue-50 border border-blue-300 rounded-lg flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FaTelegramPlane className="text-blue-600" />
                  <a
                    href={formData.telegramLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-800 hover:text-blue-800 underline break-all text-base"
                  >
                    {formData.telegramLink}
                  </a>
                </div>

                {/* 🗑️ دکمه حذف لینک */}
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, telegramLink: '' })}
                  className="text-red-500 hover:text-red-700 p-2"
                  title="حذف لینک"
                >
                  <FaTrash />
                </button>
              </div>
            )}
          </div>


          {/* تصویر */}
          <div>
            <label className="block text-gray-700 mb-1">تصویر</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300"
            />
            {formData.image && (
              <img
                src={getImageUrl(formData.image)}
                alt="Preview"
                className="w-32 h-32 object-cover rounded mt-2 mx-auto border-2 border-gray-200"
              />
            )}
          </div>

          {/* تاریخ شمسی */}
          <div>
            <label className="block text-gray-700 mb-1">
              تاریخ (شمسی) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.dateDisplay || ""}
              onChange={handleDateChange}
              placeholder="1404/09/25"
              className="w-full px-3 py-2 rounded-lg bg-gray-50 text-gray-600 text-center border border-gray-300 focus:outline-none focus:bg-white focus:border-blue-500"
              pattern="\d{4}/\d{2}/\d{2}"
              title="فرمت: 1404/09/25"
              dir="rtl"
              required
            />
            <p className="text-lg text-gray-500 mt-1">
              فرمت: سال/ماه/روز (مثلاً 1404/09/25)
            </p>
          </div>

          {/* ظرفیت */}
          <div>
            <label className="block text-gray-700 mb-1">
              ظرفیت (خالی = نامحدود)
            </label>
            <input
              type="number"
              value={formData.capacity ?? ""}
              onChange={(e) => {
                const val = e.target.value;
                setFormData({
                  ...formData,
                  capacity: val === "" ? null : parseInt(val)
                });
              }}
              placeholder="تعداد افراد (خالی بگذارید = نامحدود)"
              className="w-full px-3 py-2 rounded-lg bg-gray-50 text-gray-600 border border-gray-300 focus:outline-none focus:bg-white focus:border-blue-500"
              min="0"
            />
            <p className="text-lg text-gray-500 mt-1">
              💡 اگر خالی بگذارید، ظرفیت نامحدود خواهد بود
            </p>
          </div>

          {/* نمایش تعداد ثبت‌نام‌ها */}
          {editId && formData.registeredCount !== undefined && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-blue-800 font-medium">
                📊 تعداد ثبت‌نام‌ها: <span className="font-bold">{formData.registeredCount}</span>
                {formData.capacity && formData.capacity > 0 && (
                  <span> از {formData.capacity} نفر</span>
                )}
                {formData.capacity === null && <span> (نامحدود)</span>}
              </p>
            </div>
          )}

          {/* مکان */}
          <div>
            <label className="block text-gray-700 mb-1">
              مکان <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.location || ""}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="یزد"
              className="w-full px-3 py-2 rounded-lg bg-gray-50 text-gray-600 border border-gray-300 focus:outline-none focus:bg-white focus:border-blue-500"
              required
            />
          </div>

          {/* خطا */}
          {modalError && (
            <div className="text-red-500 bg-red-100 p-3 rounded-lg text-center border border-red-300">
              ⚠️ {modalError}
            </div>
          )}

          {/* دکمه‌ها */}
          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white text-xl py-2 rounded-lg hover:bg-blue-700 transition shadow-md"
            >
              {editId ? "✏️ به‌روزرسانی" : "افزودن"}
            </button>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="flex-1 bg-gray-300 text-gray-800 text-xl py-2 rounded-lg hover:bg-gray-400 transition shadow-md"
            >
              ❌ لغو
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EventManageModal;

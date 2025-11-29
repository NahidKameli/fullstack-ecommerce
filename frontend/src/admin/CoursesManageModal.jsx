import React, { useState } from "react";
import { FaTelegramPlane, FaPlus, FaTrash } from "react-icons/fa";

const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  if (imagePath.startsWith('http')) return imagePath;
  if (imagePath.startsWith('data:')) return imagePath;
  
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const baseUrl = apiUrl.replace('/api', '');
  return `${baseUrl}${imagePath}`;
};

function CoursesManageModal({
  formData,
  setFormData,
  inputClass,
  isModalOpen,
  setIsModalOpen,
  editId,
  modalError,
  handleSubmit,
  handleFileChange,
}) {
  const [linkInput, setLinkInput] = useState({ title: "", url: "" });
  const [linkError, setLinkError] = useState(""); // ✅ State خطا

  const handleAddLink = () => {
    // ✅ چک کردن فیلدها
    if (!linkInput.title.trim() || !linkInput.url.trim()) {
      setLinkError("لطفاً عنوان و لینک را وارد کنید");
      setTimeout(() => setLinkError(""), 3000);
      return;
    }

    // ✅ افزودن لینک
    setFormData({
      ...formData,
      links: [...(formData.links || []), { ...linkInput }]
    });

    setLinkInput({ title: "", url: "" });
    setLinkError("");
  };

  const handleRemoveLink = (index) => {
    setFormData({
      ...formData,
      links: formData.links.filter((_, i) => i !== index)
    });
  };

  return (
    <>
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setIsModalOpen(false); }}
        >
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-xl w-full max-w-md sm:max-w-lg max-h-[85vh] overflow-y-auto animate-slide-up">
            <h3 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4">
              {editId ? "ویرایش دوره" : "افزودن دوره"}
            </h3>
            
            <form onSubmit={(e) => handleSubmit(e)} className="space-y-3 sm:space-y-4 text-2xl">
              {/* عنوان */}
              <div>
                <label className="block text-gray-700">
                  عنوان <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text" 
                  value={formData.title} 
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })} 
                  placeholder="عنوان دوره" 
                  className="text-2xl w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300" 
                  required
                />
              </div>

              {/* خلاصه */}
              <div>
                <label className="block text-gray-700">
                  خلاصه <span className="text-red-500">*</span>
                </label>
                <textarea 
                  rows="4" 
                  value={formData.summary} 
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })} 
                  placeholder="خلاصه دوره" 
                  className="text-2xl w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300"
                  required
                />
              </div>

              {/* توضیحات */}
              <div>
                <label className="block text-gray-700">
                  توضیحات <span className="text-red-500">*</span>
                </label>
                <textarea 
                  rows="6" 
                  value={formData.description} 
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
                  placeholder="توضیحات کامل دوره" 
                  className="w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300"
                  required
                />
              </div>

              {/* قیمت */}
              <div>
                <label className="block text-gray-700">
                  قیمت (تومان) <span className="text-red-500">*</span>
                </label>
                <input 
                  type="number" 
                  min="0" 
                  step="1000" 
                  value={formData.price || ""} 
                  onChange={(e) => setFormData({ ...formData, price: Math.max(0, Number(e.target.value)) })} 
                  placeholder="قیمت دوره" 
                  className={inputClass}
                  required
                />
              </div>

              {/* قیمت قبلی */}
              <div>
                <label className="block text-gray-700">قیمت قبلی (تومان)</label>
                <input 
                  type="number" 
                  min="0" 
                  step="1000" 
                  value={formData.oldPrice || ""} 
                  onChange={(e) => setFormData({ ...formData, oldPrice: Math.max(0, Number(e.target.value)) })} 
                  placeholder="قیمت قبلی (اختیاری)" 
                  className="w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300" 
                />
              </div>

              {/* 🔗 مدیریت لینک‌ها */}
              <div className="border-2 border-dashed border-blue-300 rounded-lg p-4 bg-blue-50">
                <label className="block text-gray-700 font-semibold mb-2 flex items-center gap-2">
                  <FaTelegramPlane className="text-blue-600" />
                  لینک‌های تلگرام
                </label>

                {/* ✅ نمایش خطا (جایگزین Alert) */}
                {linkError && (
                  <div className="bg-red-100 text-red-700 px-3 py-2 rounded-lg mb-3 text-lg animate-pulse">
                    ⚠️ {linkError}
                  </div>
                )}

                {/* لیست لینک‌های موجود */}
                {formData.links && formData.links.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {formData.links.map((link, index) => (
                      <div key={index} className="flex items-center gap-2 bg-white p-2 rounded border">
                        <FaTelegramPlane className="text-blue-500" />
                        <div className="flex-1">
                          <p className="font-semibold text-lg">{link.title}</p>
                          <p className="text-lg text-gray-500 truncate" dir="ltr">{link.url}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveLink(index)}
                          className="text-red-500 hover:text-red-700 p-2"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* افزودن لینک جدید */}
                <div className="space-y-2">
                  <input
                    type="text"
                    value={linkInput.title}
                    onChange={(e) => {
                      setLinkInput({ ...linkInput, title: e.target.value });
                      setLinkError("");
                    }}
                    placeholder="عنوان لینک (مثلاً: گروه اصلی)"
                    className="w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300 text-xl"
                  />
                  <input
                    type="url"
                    value={linkInput.url}
                    onChange={(e) => {
                      setLinkInput({ ...linkInput, url: e.target.value });
                      setLinkError("");
                    }}
                    placeholder="https://t.me/your-channel"
                    className="w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300 text-lg"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={handleAddLink}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
                  >
                    <FaPlus /> افزودن لینک
                  </button>
                </div>
              </div>

              {/* تصویر */}
              <div>
                <label className="block text-gray-700">تصویر</label>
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
                    className="w-32 h-32 object-cover rounded mt-2 mx-auto" 
                    onError={(e) => e.target.src = "https://via.placeholder.com/150"}
                  />
                )}
              </div>

              {/* مدت‌زمان */}
              <div>
                <label className="block text-gray-700">مدت‌زمان</label>
                <input 
                  type="text" 
                  value={formData.duration} 
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })} 
                  placeholder="20 ساعت (اختیاری)" 
                  className="text-2xl w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300"
                />
              </div>

              {/* تخفیف */}
              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  id="discount-checkbox"
                  checked={formData.discount} 
                  onChange={(e) => setFormData({ ...formData, discount: e.target.checked })} 
                  className="h-5 w-5 text-blue-600" 
                />
                <label htmlFor="discount-checkbox" className="text-gray-700 cursor-pointer">
                  تخفیف دارد
                </label>
              </div>

              {/* خطای اصلی فرم */}
              {modalError && (
                <div className="text-center text-red-500 text-sm bg-red-100 p-2 rounded-lg">
                  {modalError}
                </div>
              )}

              {/* دکمه‌ها */}
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 mt-2">
                <button 
                  type="submit" 
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-800 text-white py-2 rounded-lg hover:from-blue-700 hover:to-blue-900 transition text-lg"
                >
                  {editId ? "✏️ به‌روزرسانی" : "+ افزودن"}
                </button>
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="flex-1 bg-gray-300 text-gray-800 py-2 rounded-lg hover:bg-gray-400 transition text-lg"
                >
                  ❌ لغو
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default CoursesManageModal;

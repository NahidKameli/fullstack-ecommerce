import { FaTelegramPlane, FaTrash } from "react-icons/fa";

function SubliminalsManageModal({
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

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const baseUrl = apiUrl.replace('/api', '');
    return `${baseUrl}${imagePath}`;
  };

  return (
    <>
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setIsModalOpen(false); }}
        >
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-xl w-full max-w-md sm:max-w-lg max-h-[85vh] overflow-y-auto animate-slide-up">
            <h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-4">
              {editId ? "ویرایش سابلیمینال" : "افزودن سابلیمینال"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4 text-2xl">
              {/* عنوان */}
              <div>
                <label className="block text-gray-700">
                  عنوان <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="عنوان سابلیمینال"
                  className="w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300"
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
                  placeholder="خلاصه سابلیمینال"
                  className="w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300"
                />
              </div>

              {/* توضیحات */}
              <div>
                <label className="block text-gray-700">
                  توضیحات <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows="4"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="توضیحات کامل سابلیمینال"
                  className="w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300"
                />
              </div>

              {/* قیمت */}
              <div>
                <label className="block text-gray-700">
                  قیمت (تومان) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={formData.price}
                  min="0"
                  required
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="قیمت سابلیمینال"
                  className="w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300"
                />
              </div>

              {/* قیمت قبلی */}
              <div>
                <label className="block text-gray-700">قیمت قبلی (تومان)</label>
                <input
                  type="number"
                  value={formData.oldPrice}
                  min="0"
                  onChange={(e) => setFormData({ ...formData, oldPrice: e.target.value })}
                  placeholder="قیمت قبلی (اختیاری)"
                  className="w-full px-3 py-2 text-gray-600 rounded-lg border border-gray-300"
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
                  />
                )}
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

              {/* خطاها */}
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

export default SubliminalsManageModal;

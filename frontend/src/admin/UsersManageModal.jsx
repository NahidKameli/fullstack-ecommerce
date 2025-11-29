import React from "react";

function UsersManageModal({
  formData,
  setFormData,
  isModalOpen,
  setIsModalOpen,
  editId,
  modalError,
  handleSubmit,
}) {
  if (!isModalOpen) return null;

  const inputClass = (value) =>
    `w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition text-xl ${
      value
        ? "border-gray-300 focus:ring-blue-500"
        : "border-red-300 focus:ring-red-500"
    }`;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && setIsModalOpen(false)}
    >
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md animate-slide-up">
        <h3 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4 text-center">
          {editId ? "ویرایش کاربر" : "افزودن کاربر"}
        </h3>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="space-y-4"
        >
          {/* نام */}
          <div>
            <label className="block text-gray-700 mb-1 text-2xl">
              نام <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name || ""}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="نام کاربر"
              className={inputClass(formData.name)}
              required
            />
          </div>

          {/* ایمیل */}
          <div>
            <label className="block text-gray-700 mb-1 text-xl">
              ایمیل <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={formData.email || ""}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              placeholder="ایمیل کاربر"
              className={inputClass(formData.email)}
              required
            />
          </div>

          {/* شماره موبایل */}
          <div>
            <label className="block text-gray-700 mb-1 text-xl">
              شماره موبایل
            </label>
            <input
              type="text"
              value={formData.phone || ""}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              placeholder="09123456789"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-xl"
            />
          </div>

          {/* نقش */}
          <div>
            <label className="block text-gray-700 mb-1 text-xl">
              نقش <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.role || "user"}
              onChange={(e) =>
                setFormData({ ...formData, role: e.target.value })
              }
              className={inputClass(formData.role)}
              required
            >
              <option value="user">کاربر</option>
              <option value="admin">ادمین</option>
            </select>
          </div>

          {modalError && (
            <div className="text-center text-red-500 bg-red-100 p-3 rounded text-xl">
              {modalError}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-blue-600 to-blue-800 text-white py-2 rounded-lg hover:from-blue-700 hover:to-blue-900 transition text-xl"
            >
              {editId ? "✏️به‌روزرسانی" : "+افزودن"}
            </button>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="flex-1 bg-gray-300 text-gray-800 py-2 rounded-lg hover:bg-gray-400 transition text-xl"
            >
              ❌لغو
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UsersManageModal;

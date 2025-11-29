import React from "react";

function DeleteConfirmModal({ isOpen, onConfirm, onCancel, itemName = "این آیتم" }) {
  if (!isOpen) return null;

  // ✅ تابع جدید: بعد از تأیید حذف، modal رو ببند
  const handleConfirm = () => {
    onConfirm();   // ✅ اول حذف رو انجام بده
    onCancel();    // ✅ بعد modal رو ببند
  };

  return (
    <div
      className="fixed inset-0 bg-gradient-to-br from-black/60 via-black/50 to-black/60 backdrop-blur-md transition-opacity duration-300 flex items-center justify-center z-50 p-4"
      onClick={onCancel}
    >
      <div
        className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center">
          {/* آیکون هشدار */}
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
            <svg
              className="h-6 w-6 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>

          {/* متن */}
          <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            حذف {itemName}
          </h3>
          <p className="text-xl md:text-2xl text-gray-600 mb-6">
            آیا مطمئن هستید که می‌خواهید این مورد را حذف کنید؟
            <br />
            <span className="text-red-600 font-semibold">این عملیات قابل بازگشت نیست!</span>
          </p>

          {/* دکمه‌ها */}
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 bg-gray-300 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-400 transition text-xl"
            >
              لغو
            </button>
            <button
              onClick={handleConfirm} 
              className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition text-xl"
            >
              حذف کن
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DeleteConfirmModal;

import React, { useState } from 'react';
import { FaTimes } from 'react-icons/fa';

function ConfirmBlockModal({ isOpen, onClose, onConfirm, userName, isBlocking }) {
  const [reason, setReason] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(reason.trim() || null);
    setReason('');
    onClose();
  };

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/50 to-black/60 backdrop-blur-md transition-opacity duration-300 items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-800">
            {isBlocking ? 'مسدود کردن کاربر' : 'رفع مسدودیت'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <FaTimes />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit}>
          <p className="text-gray-700 mb-4">
            {isBlocking 
              ? `آیا مطمئن هستید که می‌خواهید کاربر "${userName}" را مسدود کنید؟`
              : `آیا مطمئن هستید که می‌خواهید مسدودیت کاربر "${userName}" را برطرف کنید؟`
            }
          </p>

          {isBlocking && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                دلیل مسدودسازی (اختیاری):
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                rows="3"
                placeholder="مثال: نقض قوانین سایت، ارسال محتوای نامناسب و..."
              />
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex gap-3">
            <button
              type="submit"
              className={`flex-1 py-2 rounded-lg font-medium transition ${
                isBlocking
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              {isBlocking ? 'مسدود کن' : 'رفع مسدودیت'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 rounded-lg font-medium transition"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ConfirmBlockModal;

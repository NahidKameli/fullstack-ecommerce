import React, { useState } from "react";
import api from "../utils/api";
import { FaLock, FaLockOpen, FaEdit, FaTrash, FaTimes } from "react-icons/fa";

// ✅ Modal برای تأیید Block/Unblock
function ConfirmBlockModal({ isOpen, onClose, onConfirm, userName, isBlocking }) {
  const [reason, setReason] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(reason.trim() || null);
    setReason('');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold text-gray-800">
            {isBlocking ? 'مسدود کردن کاربر' : 'رفع مسدودیت'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition"
          >
            <FaTimes size={20} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit}>
          <p className="text-gray-700 mb-4 text-xl md:text-2xl">
            {isBlocking 
              ? `آیا مطمئن هستید که می‌خواهید کاربر "${userName}" را مسدود کنید؟`
              : `آیا مطمئن هستید که می‌خواهید مسدودیت کاربر "${userName}" را برطرف کنید؟`
            }
          </p>

          {isBlocking && (
            <div className="mb-4">
              <label className="block text-xl font-medium text-gray-700 mb-2">
                دلیل مسدودسازی (اختیاری):
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full text-xl border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-red-500 focus:border-transparent transition"
                rows="3"
                placeholder="مثال: نقض قوانین سایت، ارسال محتوای نامناسب..."
              />
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex gap-3 text-xl">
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

// ✅ UsersTable اصلی
function UsersTable({ filteredUsers = [], handleEdit, handleDelete, fetchItems, currentUser }) {
  const [loadingUserId, setLoadingUserId] = useState(null);
  const [modalState, setModalState] = useState({ 
    isOpen: false, 
    user: null 
  });

  if (!filteredUsers || !Array.isArray(filteredUsers)) {
    return (
      <div className="text-center p-4 text-gray-600">
        داده‌ای برای نمایش وجود ندارد.
      </div>
    );
  }

  // ✅ باز کردن Modal
  const openBlockModal = (user) => {
    const isAdminUser = user.role === 'admin';
    if (isAdminUser) {
      return;  // غیرفعال برای admin
    }
    setModalState({ isOpen: true, user });
  };

  // ✅ بستن Modal
  const closeModal = () => {
    setModalState({ isOpen: false, user: null });
  };

  // ✅ تأیید Block/Unblock
  const handleConfirmBlock = async (reason) => {
    const user = modalState.user;
    if (!user) return;

    setLoadingUserId(user._id);
    closeModal();

    try {
      const response = await api.patch(`/admin/users/${user._id}/block`, {
        reason: reason || undefined
      });
      
      if (response.data.success) {
        await fetchItems();
      }
    } catch (error) {
      console.error('❌ Error:', error);
      alert(error.response?.data?.message || 'خطا در تغییر وضعیت کاربر');
    } finally {
      setLoadingUserId(null);
    }
  };

  return (
    <>
      <div className="rounded-lg shadow-lg overflow-hidden bg-white">
        {/* ✅ موبایل - کارت‌ها */}
        <div className="grid gap-4 p-4 md:hidden">
          {filteredUsers.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              هیچ کاربری یافت نشد.
            </div>
          ) : (
            filteredUsers.map((user) => {
              const isAdminUser = user.role === 'admin';  // شرط جدید
              const isCurrentUser = currentUser?._id === user._id;
              const isLoading = loadingUserId === user._id;

              return (
                <div
                  key={user._id || user.id}
                  className={`border rounded-lg p-4 shadow-sm transition-all ${
                    user.isBlocked 
                      ? 'bg-red-50 border-red-300' 
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex flex-col space-y-3">
                    {/* نام و نقش */}
                    <div className="flex justify-between items-center border-b pb-2">
                      <div>
                        <p className="font-bold text-gray-800 text-lg">
                          {user.name || "-"}
                          {isCurrentUser && (
                            <span className="mr-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                              شما
                            </span>
                          )}
                        </p>
                        <p className="text-sm text-gray-500">{user.role || "user"}</p>
                      </div>
                      
                      {/* دکمه Block/Unblock */}
                      {!isAdminUser && (  // غیرفعال برای admin
                        <button
                          onClick={() => !isLoading && openBlockModal(user)}
                          disabled={isLoading}
                          className={`px-4 py-2 rounded-lg font-medium text-sm transition-all flex items-center gap-2 ${
                            isLoading
                              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                              : user.isBlocked
                              ? 'bg-green-600 hover:bg-green-700 text-white'
                              : 'bg-red-600 hover:bg-red-700 text-white'
                          }`}
                        >
                          {isLoading ? (
                            <>
                              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                              <span>در حال...</span>
                            </>
                          ) : user.isBlocked ? (
                            <>
                              <FaLockOpen />
                              <span>رفع مسدودیت</span>
                            </>
                          ) : (
                            <>
                              <FaLock />
                              <span>مسدود کردن</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {/* ایمیل */}
                    <div>
                      <span className="text-xs text-gray-500">ایمیل:</span>
                      <p className="text-sm text-gray-700 break-all">{user.email || "-"}</p>
                    </div>

                    {/* دلیل مسدودیت */}
                    {user.isBlocked && user.blockedReason && (
                      <div className="bg-red-100 border-r-4 border-red-500 p-3 rounded">
                        <p className="text-xs text-red-700 font-medium">دلیل مسدودیت:</p>
                        <p className="text-sm text-red-900 mt-1">{user.blockedReason}</p>
                      </div>
                    )}

                    {/* دکمه‌های عملیات */}
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => handleEdit(user)}
                        className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
                      >
                        <span>ویرایش</span>
                      </button>
                      <button
                        onClick={() => handleDelete(user._id || user.id)}
                        disabled={isAdminUser || isCurrentUser}  // غیرفعال برای admin یا خود
                        className={`flex-1 py-2 rounded-lg transition flex items-center justify-center gap-2 ${
                          (isAdminUser || isCurrentUser) 
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                            : 'bg-red-600 text-white hover:bg-red-700'
                        }`}
                      > 
                        <span>حذف</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ✅ دسکتاپ - جدول */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-center">
            <thead>
              <tr className="bg-gradient-to-r from-blue-600 to-blue-700 text-white text-xl">
                <th className="py-4 px-4 font-semibold">نام</th>
                <th className="py-4 px-4 font-semibold">ایمیل</th>
                <th className="py-4 px-4 font-semibold">نقش</th>
                <th className="py-4 px-4 font-semibold">وضعیت</th>
                <th className="py-4 px-4 font-semibold">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-500">
                    هیچ کاربری یافت نشد.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isAdminUser = user.role === 'admin';  
                  const isCurrentUser = currentUser?._id === user._id;
                  const isLoading = loadingUserId === user._id;

                  return (
                    <tr
                      key={user._id || user.id}
                      className={`border-b hover:bg-gray-50 transition ${
                        user.isBlocked ? 'bg-red-50' : ''
                      }`}
                    >
                      {/* نام */}
                      <td className="py-4 px-4 text-2xl">
                        <div className="flex items-center justify-center gap-2">
                          <span className="font-medium text-gray-800">
                            {user.name || "-"}
                          </span>
                          {isCurrentUser && (
                            <span className="text-lg bg-blue-100 text-blue-700 px-2 py-1 rounded">
                              شما
                            </span>
                          )}
                        </div>
                      </td>

                      {/* ایمیل */}
                      <td className="py-4 px-4 text-gray-700">
                        {user.email || "-"}
                      </td>

                      {/* نقش */}
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          user.role === 'admin' 
                            ? 'bg-purple-100 text-purple-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {user.role || "user"}
                        </span>
                      </td>

                      {/* وضعیت + دکمه Block */}
                      <td className="py-4 px-4">
                        <div className="flex flex-col items-center gap-2">
                          {isAdminUser ? (  // غیرفعال برای admin
                            <span className="text-lg text-gray-500 italic">
                              ادمین - غیرقابل تغییر
                            </span>
                          ) : isCurrentUser ? (
                            <span className="text-lg text-gray-500 italic">
                              شما نمی‌توانید خود را مسدود کنید
                            </span>
                          ) : (
                            <>
                              <button
                                onClick={() => !isLoading && openBlockModal(user)}
                                disabled={isLoading}
                                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all flex items-center gap-2 min-w-[140px] justify-center ${
                                  isLoading
                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    : user.isBlocked
                                    ? 'bg-green-600 hover:bg-green-700 text-white'
                                    : 'bg-red-600 hover:bg-red-700 text-white'
                                }`}
                              >
                                {isLoading ? (
                                  <>
                                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                                    <span>در حال...</span>
                                  </>
                                ) : user.isBlocked ? (
                                  <>
                                    <FaLockOpen />
                                    <span>رفع مسدودیت</span>
                                  </>
                                ) : (
                                  <>
                                    <FaLock />
                                    <span className="text-base">مسدود کردن</span>
                                  </>
                                )}
                              </button>

                              {user.isBlocked && user.blockedReason && (
                                <span 
                                  className="text-xl text-red-600 max-w-[150px] truncate cursor-help" 
                                  title={user.blockedReason}
                                >
                                  {user.blockedReason}
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </td>

                      {/* عملیات */}
                      <td className="py-4 px-4">
                        <div className="flex justify-center gap-2 text-xl">
                          <button
                            onClick={() => handleEdit(user)}
                            className="bg-blue-600 text-white py-1 px-3 rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
                            title="ویرایش کاربر"
                          >
                           
                            <span className="hidden lg:inline">ویرایش</span>
                          </button>
                          <button
                            onClick={() => handleDelete(user._id || user.id)}
                            disabled={isAdminUser || isCurrentUser}  // غیرفعال برای admin یا خود
                            className={`py-1 px-3 rounded-lg transition flex items-center gap-2 ${
                              (isAdminUser || isCurrentUser) 
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                                : 'bg-red-600 text-white hover:bg-red-700'
                            }`}
                            title={isAdminUser ? "ادمین - غیرقابل حذف" : isCurrentUser ? "نمی‌توانید خود را حذف کنید" : "حذف کاربر"}
                          >
                            
                            <span className="hidden lg:inline">حذف</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>


      <ConfirmBlockModal
        isOpen={modalState.isOpen}
        onClose={closeModal}
        onConfirm={handleConfirmBlock}
        userName={modalState.user?.name}
        isBlocking={!modalState.user?.isBlocked}
      />
    </>
  );
}

export default UsersTable;
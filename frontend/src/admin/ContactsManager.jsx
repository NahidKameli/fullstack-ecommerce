import { useState } from "react";
import useCrudManager from "../hooks/useCrudManager";
import api from "../utils/api";
import DeleteConfirmModal from "../modal/DeleteConfirmModal";

function ContactsManager() {
  const [filter, setFilter] = useState("all");
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: "" });
  const [toast, setToast] = useState({ show: false, message: "", type: "" });
  
  const { 
    items: contacts, 
    loading, 
    error, 
    deleteItem,
    fetchItems 
  } = useCrudManager("/admin/contacts", true);

  // ✅ Map رنگ‌ها
  const filterColors = {
    all: "bg-blue-600",
    unread: "bg-red-600",
    approved: "bg-green-600",
    pending: "bg-yellow-600"
  };

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 3000);
  };

  const handleApprove = async (id) => {
    try {
      await api.patch(`/admin/contacts/${id}/approve`);
      await fetchItems();
      showToast("✅ پیام تایید شد و در صفحه اصلی نمایش داده می‌شود", "success");
    } catch (err) {
      console.error("❌ Error approving contact:", err);
      showToast("❌ خطا در تایید پیام", "error");
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await api.patch(`/admin/contacts/${id}/read`);
      await fetchItems();
    } catch (err) {
      console.error("❌ Error marking as read:", err);
    }
  };

  const openDeleteModal = (contact) => {
    setDeleteModal({
      isOpen: true,
      id: contact._id,
      name: contact.name
    });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, id: null, name: "" });
  };

  const confirmDelete = async () => {
    try {
      await deleteItem(deleteModal.id);
      showToast("🗑 پیام با موفقیت حذف شد", "success");
    } catch (err) {
      showToast("❌ خطا در حذف پیام", "error");
    }
  };

  const calculateRows = (text) => {
    if (!text) return 2;
    
    const lines = text.split('\n').length;
    const charsPerLine = 50;
    const wrappedLines = Math.ceil(text.length / charsPerLine);
    
    const totalLines = Math.max(lines, wrappedLines);
    return Math.min(Math.max(totalLines, 2), 5);
  };

  const filteredContacts = contacts.filter((contact) => {
    if (filter === "all") return true;
    if (filter === "unread") return !contact.isRead;
    if (filter === "approved") return contact.isApproved;
    if (filter === "pending") return !contact.isApproved;
    return true;
  });

  if (loading) return <div className="text-center py-8 text-xl md:text-2xl text-gray-600">در حال بارگذاری...</div>;
  if (error) return <div className="text-center text-red-600 py-8 text-xl md:text-2xl">خطا: {error}</div>;

  return (
    <div className="p-2 sm:p-4 max-w-6xl mx-auto">
      {/* Toast */}
      {toast.show && (
        <div className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-50 px-4 sm:px-6 py-2 sm:py-3 rounded-lg shadow-lg text-white text-lg sm:text-xl md:text-2xl font-medium animate-slide-down ${
          toast.type === "success" ? "bg-green-600" : "bg-red-600"
        }`}>
          {toast.message}
        </div>
      )}

      <h2 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-center text-gray-800">
        مدیریت پیام‌ها و نظرات
      </h2>

      {/* ✅ فیلترها */}
      <div className="flex gap-1 sm:gap-2 mb-4 sm:mb-6 flex-wrap justify-center text-lg sm:text-xl md:text-2xl">
        {[
          { key: "all", label: "همه" },
          { key: "unread", label: "خوانده نشده" },
          { key: "approved", label: "تایید شده" },
          { key: "pending", label: "در انتظار" }
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 sm:px-4 md:px-6 py-1.5 sm:py-2 rounded-lg font-medium transition-all ${
              filter === f.key
                ? `${filterColors[f.key]} text-white shadow-lg`
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            {f.label}
            {f.key === "unread" && contacts.filter(c => !c.isRead).length > 0 && (
              <span className="mr-1 sm:mr-2 bg-red-500 text-white text-base sm:text-lg px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full">
                {contacts.filter(c => !c.isRead).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* آمار */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 mb-4 sm:mb-6">
        <div className="bg-blue-100 p-3 sm:p-4 rounded-lg text-center">
          <div className="text-xl md:text-2xl font-bold text-blue-600">{contacts.length}</div>
          <div className="text-xl md:text-2xl text-gray-600">کل پیام‌ها</div>
        </div>
        <div className="bg-red-100 p-3 sm:p-4 rounded-lg text-center">
          <div className="text-xl md:text-2xl font-bold text-red-600">
            {contacts.filter(c => !c.isRead).length}
          </div>
          <div className="text-xl md:text-2xl text-gray-600">خوانده نشده</div>
        </div>
        <div className="bg-green-100 p-3 sm:p-4 rounded-lg text-center">
          <div className="text-xl md:text-2xl font-bold text-green-600">
            {contacts.filter(c => c.isApproved).length}
          </div>
          <div className="text-xl md:text-2xl text-gray-600">تایید شده</div>
        </div>
        <div className="bg-yellow-100 p-3 sm:p-4 rounded-lg text-center">
          <div className="text-xl md:text-2xl font-bold text-yellow-600">
            {contacts.filter(c => !c.isApproved).length}
          </div>
          <div className="text-xl md:text-2xl text-gray-600">در انتظار</div>
        </div>
      </div>

      {/* لیست پیام‌ها */}
      <div className="grid gap-3 sm:gap-4">
        {filteredContacts.length === 0 ? (
          <div className="text-center text-gray-600 py-8 sm:py-12 bg-gray-50 rounded-lg">
            <p className="text-lg sm:text-xl md:text-2xl">📭 پیامی برای نمایش وجود ندارد</p>
          </div>
        ) : (
          filteredContacts.map((contact) => (
            <div
              key={contact._id}
              className={`p-3 sm:p-4 md:p-5 rounded-xl border-2 transition-all ${
                contact.isRead 
                  ? "bg-white border-gray-200" 
                  : "bg-blue-50 border-blue-300 shadow-md"
              }`}
            >
              {/* هدر */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-3 gap-2 sm:gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-base sm:text-lg md:text-xl text-gray-800 break-words">{contact.name}</h3>
                    {!contact.isRead && (
                      <span className="text-xs sm:text-sm md:text-base bg-red-500 text-white px-2 py-0.5 sm:py-1 rounded-full whitespace-nowrap">
                        جدید
                      </span>
                    )}
                  </div>
                  <p className="text-sm sm:text-base md:text-lg text-gray-600 break-words">{contact.email}</p>
                  <p className="text-lg md:text-xl text-gray-400 mt-1">
                    {new Date(contact.createdAt).toLocaleDateString("fa-IR", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </p>
                </div>

                {/* وضعیت تایید */}
                <div className="flex gap-2 flex-wrap justify-start sm:justify-end flex-shrink-0">
                  {contact.isApproved ? (
                    <span className="text-xs sm:text-sm md:text-base bg-green-100 text-green-800 px-2 sm:px-3 py-1 rounded-full font-medium whitespace-nowrap">
                      ✓ تایید شده
                    </span>
                  ) : (
                    <button
                      onClick={() => handleApprove(contact._id)}
                      className="text-sm sm:text-base md:text-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg hover:shadow-lg transition-all font-medium whitespace-nowrap"
                    >
                      ✓ تایید برای نمایش
                    </button>
                  )}
                </div>
              </div>

              {/* متن پیام */}
              <div className="mb-3">
                <textarea
                  readOnly
                  value={contact.message}
                  rows={calculateRows(contact.message)}
                  className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 sm:p-3 text-xl md:text-2xl text-gray-700 leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-blue-300"
                />
              </div>

              {/* دکمه‌های عملیات */}
              <div className="flex gap-2 justify-end flex-wrap">
                {!contact.isRead && (
                  <button
                    onClick={() => handleMarkAsRead(contact._id)}
                    className="text-sm sm:text-base md:text-lg bg-gray-200 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg hover:bg-gray-300 transition whitespace-nowrap"
                  >
                    ✓ خوانده شد
                  </button>
                )}
                <button
                  onClick={() => openDeleteModal(contact)}
                  className="text-sm sm:text-base md:text-lg bg-red-600 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg hover:bg-red-700 transition whitespace-nowrap"
                >
                  🗑 حذف
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        onConfirm={confirmDelete}
        onCancel={closeDeleteModal}
        itemName={`پیام ${deleteModal.name}`}
      />
    </div>
  );
}

export default ContactsManager;

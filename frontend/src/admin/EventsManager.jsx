import React, { useState } from "react";
import useCrudManager from "../hooks/useCrudManager";
import useModalManager from "../hooks/useModalManager";
import EventTable from "./EventTable";
import EventManageModal from "./EventManageModal";
import DeleteConfirmModal from "../modal/DeleteConfirmModal";
import jalaali from 'jalaali-js';

function EventsManager() {
  const {
    items: events,
    search,
    setSearch,
    loading,
    error: crudError,
    handleAddOrUpdate,
    handleDelete: crudDelete,
    filteredItems: filteredEvents,
    fetchItems,
    currentPage,
  } = useCrudManager("admin/events", true);

  const [originalDate, setOriginalDate] = useState(null);

  const convertToJalali = (isoDate) => {
    if (!isoDate) return "";
    try {
      const date = new Date(isoDate);
      const { jy, jm, jd } = jalaali.toJalaali(
        date.getUTCFullYear(),
        date.getUTCMonth() + 1,
        date.getUTCDate()
      );
      return `${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`;
    } catch (error) {
      console.error("❌ خطا در تبدیل تاریخ:", error);
      return "";
    }
  };

  const {
    isModalOpen,
    formData,
    setFormData,
    editId,
    modalError,
    openModal,
    closeModal: baseCloseModal,
    handleEdit: baseHandleEdit,
    handleSubmit,
  } = useModalManager(
    async (data, editId) => {
      const eventData = {
        ...data,
        price: Math.max(0, Number(data.price) || 0),
        capacity: data.capacity === null || data.capacity === "" ? null : Math.max(0, Number(data.capacity)),
        isActive: data.isActive ?? true,
      };

      if (editId) {
        if (data.date && data.date !== originalDate) {
          eventData.date = new Date(data.date).toISOString();
          eventData.dateDisplay = data.dateDisplay || "";
          console.log("📅 Date changed:", { old: originalDate, new: eventData.date });
        } else {
          eventData.date = originalDate;
          eventData.dateDisplay = data.dateDisplay || "";
          console.log("📅 Date unchanged:", originalDate);
        }
      } else {
        eventData.date = data.date ? new Date(data.date).toISOString() : new Date().toISOString();
        eventData.dateDisplay = data.dateDisplay || "";
        console.log("📅 New event date:", eventData.date);
      }

      await handleAddOrUpdate(eventData, ["title", "summary", "price", "date", "location"]);
      await fetchItems(currentPage);

      console.log("✅ Event saved successfully!");
    },
    ["title", "summary", "price", "date", "location"]
  );

  // ✅ فیکس اصلی: closeModal نباید formData رو ریست کنه
  const closeModal = () => {
    setOriginalDate(null);
    baseCloseModal();
  };

  const handleEdit = (event) => {
    console.log("✏️ Editing event:", event);

    setOriginalDate(event.date);

    const jalaliDate = convertToJalali(event.date);
    
    console.log("📅 Date conversion for edit:", {
      original: event.date,
      jalali: jalaliDate
    });

    const editData = {
      _id: event._id,
      title: event.title || "",
      summary: event.summary || "",
      description: event.description || "",
      price: event.price ?? "",
      image: event.image || "",
      date: event.date || "",
      dateDisplay: jalaliDate,
      location: event.location || "",
      capacity: event.capacity ?? "",
      telegramLink: event.telegramLink || "",
      registeredCount: event.registeredCount ?? (event.registeredUsers?.length || 0),
      isActive: event.isActive ?? true,
    };

    console.log("📝 Edit data prepared:", editData);

    baseHandleEdit(editData);
  };

  const handleAdd = () => {
    console.log("➕ Opening create modal");
    
    setOriginalDate(null);
    
    const today = new Date();
    const { jy, jm, jd } = jalaali.toJalaali(today);
    const jalaliToday = `${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`;
    
    console.log("📅 Setting today's date:", {
      gregorian: today.toISOString(),
      jalali: jalaliToday
    });

    setFormData({
      title: "",
      summary: "",
      description: "",
      price: "",
      image: "",
      date: today.toISOString(),
      dateDisplay: jalaliToday,
      location: "",
      capacity: null,
      telegramLink: "",
      registeredCount: 0,
      isActive: true,
    });

    openModal();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    itemId: null,
    itemName: "",
  });

  const handleDeleteClick = (eventOrId) => {
    let eventId, eventName;

    if (typeof eventOrId === 'object' && eventOrId !== null) {
      eventId = eventOrId._id || eventOrId.id;
      eventName = eventOrId.title || "این ایونت";
    } else if (typeof eventOrId === 'string') {
      eventId = eventOrId;
      const event = events.find(e => e._id === eventOrId || e.id === eventOrId);
      eventName = event?.title || "این ایونت";
    }

    if (!eventId) {
      console.error("❌ No ID found!");
      return;
    }

    setDeleteModal({
      isOpen: true,
      itemId: eventId,
      itemName: eventName
    });
  };

  const confirmDelete = async () => {
    if (!deleteModal.itemId) {
      cancelDelete();
      return;
    }

    try {
      await crudDelete(deleteModal.itemId);
      await fetchItems(currentPage);
      cancelDelete();
    } catch (error) {
      console.error("❌ خطا در حذف:", error);
      cancelDelete();
    }
  };

  const cancelDelete = () => {
    setDeleteModal({ isOpen: false, itemId: null, itemName: "" });
  };

  if (crudError && crudError.includes("401")) {
    return (
      <div className="p-6 bg-red-50 rounded-lg">
        <h2 className="text-xl text-red-600 font-bold mb-4">⚠️ خطای احراز هویت</h2>
        <p className="mb-4">لطفاً دوباره وارد شوید</p>
        <button
          onClick={() => (window.location.href = "/login")}
          className="bg-blue-600 text-white px-6 py-2 rounded"
        >
          بازگشت به صفحه ورود
        </button>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6 min-h-screen">
      <h2 className="text-xl sm:text-2xl font-semibold text-gray-700 mb-6 text-center sm:text-right">
        مدیریت ایونت‌ها
      </h2>

      <div className="flex flex-col md:flex-row justify-between mb-6 gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جستجوی ایونت..."
          className="flex-1 max-w-md px-4 py-2 text-gray-600 rounded-lg text-xl md:text-2xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition duration-300"
        />
        <button
          onClick={handleAdd}
          className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-2 px-4 rounded-lg hover:from-blue-700 hover:to-blue-900 transition text-lg md:text-xl shadow-md whitespace-nowrap"
        >
          + افزودن ایونت
        </button>
      </div>

      {loading && (
        <div className="text-center text-gray-600 text-lg animate-pulse">
          در حال بارگذاری...
        </div>
      )}

      {crudError && !crudError.includes("401") && (
        <div className="text-center text-red-500 bg-red-100 p-3 rounded-lg mb-4">
          {crudError}
        </div>
      )}

      <EventTable
        filteredEvents={filteredEvents || []}
        handleEdit={handleEdit}
        handleDelete={handleDeleteClick}
      />

      <EventManageModal
        formData={formData}
        setFormData={setFormData}
        isModalOpen={isModalOpen}
        setIsModalOpen={closeModal}
        editId={editId}
        modalError={modalError}
        handleSubmit={handleSubmit}
        handleFileChange={handleFileChange}
      />

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        itemName={deleteModal.itemName}
      />
    </div>
  );
}

export default EventsManager;

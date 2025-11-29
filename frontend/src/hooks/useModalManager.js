import { useState } from "react";

const useModalManager = (onSubmit, requiredFields = []) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({});
  const [editId, setEditId] = useState(null);
  const [modalError, setModalError] = useState("");

  const resetForm = () => {
    setFormData({});
    setEditId(null);
    setModalError("");
  };

  // ⛑️ پارامتر isEdit اضافه شد (false = افزودن جدید، true = ویرایش)
  const openModal = (isEdit = false) => {
    if (!isEdit) resetForm();  // فقط در حالت افزودن فرم ریست شود
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    // ⛔ نباید بلافاصله formData پاک شود، چون هنگام ویرایش ممکن است دوباره باز شود
    setTimeout(() => {
      // فقط وقتی اضافه بود ریست کند
      if (!editId) {
        resetForm();
      }
    }, 200);
  };

  const handleEdit = (item) => {
    console.log("✏️ Editing item:", item);

    // پر کردن داده‌ها با داده‌های کاربر فعلی
    setFormData({
      _id: item._id || item.id,
      title: item.title || "",
      summary: item.summary || "",
      description: item.description || "",
      content: item.content || "",
      price: String(item.price || ""),
      oldPrice: String(item.oldPrice || ""),
      image: item.image || "",
      imagePreview: item.image || "",
      duration: item.duration || item.time || "",
      discount: Boolean(item.discount),
      location: item.location || "",
      // ✅ این قسمت مهم است: تاریخ شمسی تنظیم شده از EventsManager حفظ شود
      dateDisplay: item.dateDisplay || "",
      date: item.date || "",
      capacity: item.capacity ?? "",
      isActive: item.isActive ?? true,
      links: item.links || [],
      telegramLink: item.telegramLink || "",
    });

    setEditId(item._id || item.id);

    // ❗ هنگام ویرایش مودال را باز کن بدون reset فرم
    openModal(true);
  };

  // فقط مسئول ارسال داده است
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setModalError("");

      const dataToSubmit = {
        ...formData,
        _id: editId || formData._id,
      };

      console.log("📤 Submitting:", dataToSubmit);
      await onSubmit(dataToSubmit);

      closeModal();
    } catch (error) {
      console.error("❌ Submit error:", error);
      setModalError(error.response?.data?.message || "خطا در ارسال");
    }
  };

  return {
    isModalOpen,
    setIsModalOpen,
    formData,
    setFormData,
    editId,
    modalError,
    openModal,
    closeModal,
    handleEdit,
    handleSubmit,
  };
};

export default useModalManager;

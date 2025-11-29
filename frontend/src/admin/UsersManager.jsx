import React from "react";
import UsersTable from "./UsersTable";
import UsersManageModal from "./UsersManageModal";
import DeleteConfirmModal from "../modal/DeleteConfirmModal";
import useCrudManager from "../hooks/useCrudManager";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth"; // ✅ اضافه شد

function UsersManager() {
  const { user: currentUser } = useAuth(); // ✅ گرفتن کاربر فعلی
  
  const {
    items: users,
    search,
    setSearch,
    loading,
    error,
    filteredItems,
    fetchItems,
    handleAddOrUpdate,
    handleDelete: crudDelete,
    clearError,
  } = useCrudManager("admin/users", true);

  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [formData, setFormData] = React.useState({
    name: "",
    email: "",
    phone: "",
    role: "user",
    password: "",
  });
  const [editId, setEditId] = React.useState(null);
  const [modalError, setModalError] = React.useState("");

  const [deleteModal, setDeleteModal] = React.useState({
    isOpen: false,
    itemId: null,
    itemName: "",
  });

  const handleSubmit = async () => {
    setModalError("");

    if (!formData.name || !formData.email || !formData.role) {
      setModalError("تمام فیلدهای الزامی را پر کنید");
      return;
    }

    try {
      const dataToSubmit = { ...formData };

      if (!dataToSubmit.password || dataToSubmit.password.trim() === "") {
        delete dataToSubmit.password;
      }

      if (editId) {
        dataToSubmit._id = editId;
      }

      await handleAddOrUpdate(dataToSubmit, ["name", "email", "role"]);

      setIsModalOpen(false);
      setFormData({ name: "", email: "", phone: "", role: "user", password: "" });
      setEditId(null);
      setModalError("");

      await fetchItems();
    } catch (err) {
      setModalError(err.message || "خطا در عملیات");
    }
  };

  const handleEdit = (user) => {
    console.log("📝 Editing user:", user);

    if (!user?._id) {
      setModalError("خطا: داده‌های کاربر نامعتبر است");
      return;
    }

    setEditId(user._id);
    setIsModalOpen(true);
    setModalError("");

    setFormData({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || user.mobile || "",
      role: user.role || "user",
      password: "",
    });
  };

  const handleDeleteClick = (userOrId) => {
    console.log("🗑️ Delete clicked - Input:", userOrId);
    console.log("🔍 Type:", typeof userOrId);

    let userId, userName;

    if (typeof userOrId === 'object' && userOrId !== null) {
      userId = userOrId._id || userOrId.id;
      userName = userOrId.name || "این کاربر";
    } else if (typeof userOrId === 'string') {
      userId = userOrId;
      const user = users.find(u => u._id === userOrId || u.id === userOrId);
      userName = user?.name || "این کاربر";
    }

    console.log("🆔 Final ID:", userId);
    console.log("📝 Final Name:", userName);

    if (!userId) {
      console.error("❌ No ID found!");
      setModalError("خطا: شناسه کاربر یافت نشد");
      return;
    }

    setDeleteModal({
      isOpen: true,
      itemId: userId,
      itemName: userName
    });
  };

  const confirmDelete = async () => {
    console.log("🔥 Confirming delete...");
    console.log("📦 Delete modal state:", deleteModal);

    if (!deleteModal.itemId) {
      console.error("❌ No itemId in deleteModal!");
      cancelDelete();
      return;
    }

    try {
      console.log("🗑️ Deleting user with ID:", deleteModal.itemId);
      await crudDelete(deleteModal.itemId);
      await fetchItems();
      cancelDelete();
    } catch (error) {
      console.error("❌ خطا در حذف:", error);
      setModalError(error.response?.data?.message || "خطا در حذف کاربر");
      cancelDelete();
    }
  };

  const cancelDelete = () => {
    setDeleteModal({ isOpen: false, itemId: null, itemName: "" });
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData({ name: "", email: "", phone: "", role: "user", password: "" });
    setEditId(null);
    setModalError("");
  };

  if (loading && users.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">در حال بارگذاری کاربران...</p>
        </div>
      </div>
    );
  }

  if (error && users.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️ {error}</div>
          <button
            onClick={() => fetchItems()}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
          >
            <Link to="/login">تلاش مجدد</Link>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6">
      <h2 className="text-xl sm:text-2xl font-semibold text-gray-700 mb-4 text-center sm:text-right">
        مدیریت کاربران
      </h2>

      {(error || modalError) && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 flex items-center justify-between">
          <span>{error || modalError}</span>
          <button
            onClick={() => {
              clearError();
              setModalError("");
            }}
            className="text-red-700 hover:text-red-900 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جستجوی کاربر (نام، ایمیل، تلفن)..."
          className="w-full sm:max-w-md px-4 py-2 text-xl md:text-2xl text-gray-600 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition duration-300"
        />
      </div>

      <div className="text-sm text-gray-600 mb-3">
        {search ? (
          <span>
            نتایج جستجو: <strong>{filteredItems.length}</strong> از{" "}
            <strong>{users.length}</strong> کاربر
          </span>
        ) : (
          <span className="text-xl md:text-2xl">
            تعداد کل کاربران: <strong>{users.length}</strong>
          </span>
        )}
      </div>

      {/* ✅ پاس دادن currentUser و fetchItems */}
      <UsersTable
        filteredUsers={filteredItems}
        handleEdit={handleEdit}
        handleDelete={handleDeleteClick}
        fetchItems={fetchItems}
        currentUser={currentUser}
      />

      <UsersManageModal
        formData={formData}
        setFormData={setFormData}
        isModalOpen={isModalOpen}
        setIsModalOpen={handleCloseModal}
        editId={editId}
        modalError={modalError}
        handleSubmit={handleSubmit}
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

export default UsersManager;

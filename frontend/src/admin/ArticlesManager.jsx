import { useState, useEffect } from "react";
import useCrudManager from "../hooks/useCrudManager";
import ArticleTable from "./ArticleTable";
import ArticleManageModal from "./ArticleManageModal";
import DeleteConfirmModal from "../modal/DeleteConfirmModal";

function ArticlesManager() {
  const {
    items: articles,
    search,
    setSearch,
    loading,
    error,
    createItem,
    updateItem,
    handleDelete: crudDelete,
    filteredItems: filteredArticles,
    fetchItems,
    clearError,
  } = useCrudManager("/admin/articles", true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    content: "",
    image: null,
    imageFile: null,
    imagePreview: "",
  });

  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    itemId: null,
    itemName: "",
  });

  const openModal = () => {
    setFormData({
      title: "",
      summary: "",
      content: "",
      image: null,
      imageFile: null,
      imagePreview: "",
    });
    setEditId(null);
    setIsModalOpen(true);
  };

  // 🎯 تابع کمکی برای ساخت URL کامل
  const getImageUrl = (imagePath) => {
    if (!imagePath) return "";
    if (imagePath.startsWith('http')) return imagePath;
    
    // ✅ استفاده از VITE_API_URL
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const baseUrl = apiUrl.replace('/api', ''); // حذف /api
    return `${baseUrl}${imagePath}`;
  };

  const handleEdit = (article) => {
    console.log('📝 Editing article:', article);
    setFormData({
      _id: article._id,
      title: article.title || "",
      summary: article.summary || "",
      content: article.content || "",
      image: article.image || null,
      imageFile: null,
      imagePreview: getImageUrl(article.image)  // 🎯 اصلاح شد
    });
    setEditId(article._id);
    setIsModalOpen(true);
  };

  const handleArticleSubmit = async (formDataToSend, currentEditId) => {
    try {
      if (currentEditId) {
        await updateItem(currentEditId, formDataToSend);
      } else {
        await createItem(formDataToSend);
      }
      await fetchItems();
      setIsModalOpen(false);
    } catch (error) {
      console.error("❌ Submit failed:", error);
      throw error;
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          imageFile: file,
          imagePreview: reader.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteClick = (articleOrId) => {
    let articleId, articleName;
    if (typeof articleOrId === "object" && articleOrId !== null) {
      articleId = articleOrId._id || articleOrId.id;
      articleName = articleOrId.title || "این مقاله";
    } else {
      articleId = articleOrId;
      const article = articles.find((a) => a._id === articleOrId);
      articleName = article?.title || "این مقاله";
    }
    setDeleteModal({ isOpen: true, itemId: articleId, itemName: articleName });
  };

  const confirmDelete = async () => {
    try {
      await crudDelete(deleteModal.itemId);
      await fetchItems();
      setDeleteModal({ isOpen: false, itemId: null, itemName: "" });
    } catch (error) {
      console.error("❌", error);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  return (
    <div className="p-6 min-h-screen">
      <h2 className="text-xl md:text-2xl font-semibold text-gray-700 mb-4 text-center md:text-right">
        مدیریت مقاله‌ها
      </h2>

      <div className="flex flex-col md:flex-row text-xl md:text-2xl sm:items-center sm:justify-between gap-3 mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جستجوی مقاله..."
          className="w-full md:max-w-md px-4 py-2 text-gray-600 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition duration-300"
        />
        <button
          onClick={openModal}
          className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-2 px-4 rounded-lg hover:from-blue-700 hover:to-blue-900 transition text-lg md:text-xl shadow-md w-full sm:w-auto"
        >
          + افزودن مقاله
        </button>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg flex justify-between items-center mb-4">
          <span>{error}</span>
          <button onClick={clearError} className="text-red-900 font-bold">✕</button>
        </div>
      )}

      {loading && (
        <div className="text-center text-gray-600 text-xl py-8 animate-pulse">
          ⏳ در حال بارگذاری...
        </div>
      )}

      <ArticleTable
        filteredArticles={filteredArticles}
        handleEdit={handleEdit}
        handleDelete={handleDeleteClick}
      />

      <ArticleManageModal
        formData={formData}
        setFormData={setFormData}
        isModalOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editId={editId}
        modalError={null}
        handleSubmit={handleArticleSubmit}
        handleFileChange={handleFileChange}
      />

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteModal({ isOpen: false, itemId: null, itemName: "" })}
        itemName={deleteModal.itemName}
      />
    </div>
  );
}

export default ArticlesManager;

import { useState, useEffect, useCallback } from "react";
import api from "../utils/api.js";

const useCrudManager = (resourcePath, isAdminPanel = false) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [total, setTotal] = useState(0);

  // ✅ با useCallback، فقط یک بار ساخته میشه
  const fetchItems = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError(null);

      const url = isAdminPanel
        ? `${resourcePath}?page=${page}`
        : `${resourcePath}`;

      console.log("📡 Fetching:", url);

      const response = await api.get(url);
      console.log("✅ Response:", response.data);

      if (isAdminPanel) {
        const items =
          response.data.transactions ||
          response.data.users ||
          response.data.courses ||
          response.data.events ||
          response.data.subliminals ||
          response.data.articles ||
          response.data.contacts ||
          response.data.data ||
          response.data.items ||
          response.data;

        setItems(Array.isArray(items) ? items : []);
        setTotalPages(response.data.totalPages || 1);
        setTotal(response.data.total || 0);
        setCurrentPage(page);
      } else {
        setItems(Array.isArray(response.data) ? response.data : []);
      }
    } catch (err) {
      console.error("❌ Error fetching items:", err);
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }, [resourcePath, isAdminPanel]); 

  const createItem = async (formData) => {
    try {
      setLoading(true);
      setError(null);

      const isFormData = formData instanceof FormData;
      const config = isFormData
        ? { headers: { "Content-Type": "multipart/form-data" } }
        : {};

      console.log("➕ Creating item", isFormData ? "(FormData)" : "(JSON)");

      const response = await api.post(resourcePath, formData, config);
      console.log("✅ Created:", response.data);

      setItems((prev) => [...prev, response.data]);
      return response.data;
    } catch (err) {
      console.error("❌ Error creating item:", err);
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateItem = async (id, formData) => {
    try {
      setLoading(true);
      setError(null);

      console.log("✏️ Updating item:", id);
      const response = await api.put(`${resourcePath}/${id}`, formData);
      console.log("✅ Updated:", response.data);

      setItems((prev) =>
        prev.map((item) => (item._id === id ? response.data : item))
      );

      return response.data;
    } catch (err) {
      console.error("❌ Error updating item:", err);

      let errorMessage = "خطا در به‌روزرسانی";

      if (err.response?.status === 404) {
        errorMessage = "آیتم مورد نظر یافت نشد";
      } else if (err.response?.status === 403) {
        errorMessage = "شما دسترسی لازم را ندارید";
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      }

      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (id) => {
    if (!id) {
      throw new Error("شناسه آیتم برای حذف موجود نیست");
    }

    try {
      setLoading(true);
      setError(null);

      console.log("🗑️ Deleting item:", id);
      await api.delete(`${resourcePath}/${id}`);
      console.log("✅ Deleted:", id);

      setItems((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      console.error("❌ Error deleting item:", err);

      let errorMessage = "خطا در حذف";

      if (err.response?.status === 404) {
        errorMessage = "آیتم مورد نظر یافت نشد";
      } else if (err.response?.status === 403) {
        errorMessage = "شما دسترسی لازم را ندارید";
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      }

      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData, editId = null) => {
    try {
      console.log("📤 handleSubmit called");

      if (editId) {
        console.log("✏️ Updating:", editId);
        return await updateItem(editId, formData);
      } else {
        console.log("➕ Creating new item");
        return await createItem(formData);
      }
    } catch (err) {
      console.error("❌ Submit failed:", err);
      throw err;
    }
  };

  const handleAddOrUpdate = async (data, requiredFields = []) => {
    const missingFields = requiredFields.filter((field) => !data[field]);
    if (missingFields.length > 0) {
      throw new Error(`فیلدهای ${missingFields.join(", ")} الزامی هستند`);
    }

    if (data._id) {
      const { _id, ...updateData } = data;
      return await updateItem(_id, updateData);
    } else {
      return await createItem(data);
    }
  };

  const filteredItems = items.filter((item) => {
    if (!search) return true;

    const searchLower = search.toLowerCase();
    return (
      (item.name && item.name.toLowerCase().includes(searchLower)) ||
      (item.email && item.email.toLowerCase().includes(searchLower)) ||
      (item.title && item.title.toLowerCase().includes(searchLower)) ||
      (item.mobile && item.mobile.toLowerCase().includes(searchLower))
    );
  });

  const clearError = () => setError(null);

  useEffect(() => {
    console.log("🔄 Fetching page:", currentPage);
    fetchItems(currentPage);
  }, [currentPage, fetchItems]); 

  return {
    items,
    setItems,
    loading,
    error,
    currentPage,
    totalPages,
    total,
    search,
    setSearch,
    filteredItems,
    fetchItems,
    createItem,
    updateItem,
    deleteItem,
    handleSubmit,
    handleAddOrUpdate,
    handleDelete: deleteItem,
    setCurrentPage,
    clearError,
  };
};

export default useCrudManager;

import { useState } from "react";
import useCrudManager from "../hooks/useCrudManager";
import useModalManager from "../hooks/useModalManager";
import SubliminalsTable from "./SubliminalsTable";
import SubliminalsManageModal from "./SubliminalsManageModal";
import DeleteConfirmModal from "../modal/DeleteConfirmModal";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import api from "../utils/api";
import { CgMenuGridO } from "react-icons/cg";
import { FaList } from "react-icons/fa";

function SubliminalsManager() {
  const {
    items: subliminals,
    loading,
    error,
    currentPage,
    totalPages,
    search,
    setSearch,
    filteredItems,
    handleAddOrUpdate,
    handleDelete: crudDelete,
    setCurrentPage,
    clearError,
    fetchItems,
  } = useCrudManager("admin/subliminals", true);

  const {
    isModalOpen,
    formData,
    setFormData,
    editId,
    modalError,
    openModal,
    closeModal,
    handleEdit,
    handleSubmit,
  } = useModalManager(
    async (data) => {
      await handleAddOrUpdate(data, ["title", "summary", "description", "price", "image"]);
      await fetchItems(currentPage);
    },
    ["title", "summary", "description", "price", "image"]
  );

  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    itemId: null,
    itemName: "",
  });

  const [isDragMode, setIsDragMode] = useState(false);

  const getImageUrl = (imagePath) => {
    if (!imagePath) return "https://via.placeholder.com/150";
    if (imagePath.startsWith('http')) return imagePath;
    if (imagePath.startsWith('data:')) return imagePath; // Base64
    
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const baseUrl = apiUrl.replace('/api', '');
    return `${baseUrl}${imagePath}`;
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

  const handleDeleteClick = (subliminalOrId) => {
    console.log("🗑️ Delete clicked:", subliminalOrId);

    let subliminalId, subliminalName;

    if (typeof subliminalOrId === 'object' && subliminalOrId !== null) {
      subliminalId = subliminalOrId._id || subliminalOrId.id;
      subliminalName = subliminalOrId.title || "این سابلیمینال";
    } else if (typeof subliminalOrId === 'string') {
      subliminalId = subliminalOrId;
      const subliminal = subliminals.find(s => s._id === subliminalOrId || s.id === subliminalOrId);
      subliminalName = subliminal?.title || "این سابلیمینال";
    } else {
      console.error("❌ Invalid input:", subliminalOrId);
      return;
    }

    if (!subliminalId) {
      console.error("❌ No ID found!");
      return;
    }

    setDeleteModal({
      isOpen: true,
      itemId: subliminalId,
      itemName: subliminalName
    });
  };

  const confirmDelete = async () => {
    if (!deleteModal.itemId) {
      console.error("❌ No itemId!");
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

  // ✅ اصلاح شده
  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const reorderedSubliminals = Array.from(subliminals);
    const [movedSubliminal] = reorderedSubliminals.splice(result.source.index, 1);
    reorderedSubliminals.splice(result.destination.index, 0, movedSubliminal);

    const updatedOrder = reorderedSubliminals.map((subliminal, index) => ({
      id: subliminal._id || subliminal.id,
      order: index + 1,
    }));

    try {
      await api.put("admin/subliminals/reorder", { subliminals: updatedOrder });
      await fetchItems(currentPage);
    } catch (error) {
      console.error("❌ خطا در تغییر ترتیب:", error);
    }
  };

  return (
    <>
      <div className="py-3 md:py-6">
        <h2 className="text-xl md:text-2xl font-semibold text-gray-700 mb-4 text-center md:text-right">
          مدیریت سابلیمینال‌ها
        </h2>
        <div className="flex flex-col justify-between md:flex-row">
          {!isDragMode && (
            <div className="flex flex-col md:flex-row text-xl md:text-2xl sm:items-center sm:justify-between gap-3">
              <input
                type="text"
                placeholder="جستجو بر اساس عنوان..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full md:max-w-md px-4 py-2 text-gray-600 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition duration-300"
              />
            </div>
          )}
          <div className="flex flex-col md:flex-row gap-2 flex-wrap mt-2 md:mt-0">
            <button
              onClick={() => setIsDragMode(!isDragMode)}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-xl"
            >
              {isDragMode ? <FaList /> : <CgMenuGridO />}
              {isDragMode ? "حالت عادی" : "چینش دستی"}
            </button>
            <button
              onClick={openModal}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-xl"
            >
              + افزودن سابلیمینال
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg flex justify-between items-center">
          <span>{error}</span>
          <button onClick={clearError} className="text-red-900 font-bold">✕</button>
        </div>
      )}

      {loading && (
        <div className="text-center text-gray-600 text-xl py-8">
          در حال بارگذاری...
        </div>
      )}

      {!loading && (
        <>
          {isDragMode ? (
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="subliminals-list">
                {(provided) => (
                  <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                    {subliminals.map((subliminal, index) => (
                      <Draggable
                        key={subliminal._id || subliminal.id}
                        draggableId={String(subliminal._id || subliminal.id)}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`bg-white p-4 rounded-lg shadow flex items-center gap-4 ${
                              snapshot.isDragging ? "opacity-50" : ""
                            }`}
                          >
                            <CgMenuGridO className="text-gray-400 text-2xl" />
                            <img
                              src={getImageUrl(subliminal.image)}
                              alt={subliminal.title}
                              className="w-16 h-16 object-cover rounded"
                            />
                            <div className="flex-1">
                              <h3 className="font-semibold text-2xl">{subliminal.title}</h3>
                              <p className="text-gray-600 text-2xl">
                                {subliminal.summary?.slice(0, 60)}...
                              </p>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          ) : (
            <SubliminalsTable
              filteredSubliminals={filteredItems}
              handleEdit={handleEdit}
              handleDelete={handleDeleteClick}
            />
          )}
        </>
      )}

      {/* ✅ بهینه شده */}
      {!isDragMode && totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className={`px-5 py-2 rounded-lg text-xl transition ${
              currentPage === 1
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            قبلی
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-4 py-2 rounded-lg transition ${
                page === currentPage
                  ? "bg-blue-600 text-white font-bold"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className={`px-5 py-2 rounded-lg text-xl transition ${
              currentPage === totalPages
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            بعدی
          </button>
        </div>
      )}

      <SubliminalsManageModal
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
    </>
  );
}

export default SubliminalsManager;

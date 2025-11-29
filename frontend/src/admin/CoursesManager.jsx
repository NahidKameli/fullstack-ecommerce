import { useState } from "react";
import useCrudManager from "../hooks/useCrudManager";
import useModalManager from "../hooks/useModalManager";
import CoursesTable from "./CoursesTable";
import CoursesManageModal from "./CoursesManageModal";
import DeleteConfirmModal from "../modal/DeleteConfirmModal";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import api from "../utils/api";
import { CgMenuGridO } from "react-icons/cg";
import { FaList } from "react-icons/fa";

function CoursesManager() {
  const {
    items: courses,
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
  } = useCrudManager("admin/courses", true);

  const {
    isModalOpen,
    formData,
    setFormData,
    editId,
    modalError,
    setModalError,
    openModal,
    closeModal,
    handleEdit,
  } = useModalManager(
    async (data, editId) => {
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
    if (imagePath.startsWith('data:')) return imagePath;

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

  // ✅ handleSubmit سفارشی که links رو هم می‌فرسته

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // ✅ لاگ کامل برای دیباگ
      console.log("🔍 Current formData:", formData);
      console.log("🔗 Links in formData:", formData.links);
      console.log("🆔 Edit ID:", editId);

      const dataToSubmit = {
        ...formData,
        links: formData.links || [],
        _id: editId || formData._id,
      };

      console.log("📤 Final data to submit:", dataToSubmit);

      await handleAddOrUpdate(dataToSubmit, ["title", "summary", "description", "price", "image"]);
      await fetchItems(currentPage);

      closeModal();
    } catch (error) {
      console.error("❌ Submit error:", error);
      setModalError(error.response?.data?.message || "خطا در ارسال");
    }
  };

  const handleDeleteClick = (courseOrId) => {
    let courseId, courseName;

    if (typeof courseOrId === 'object' && courseOrId !== null) {
      courseId = courseOrId._id || courseOrId.id;
      courseName = courseOrId.title || "این دوره";
    } else if (typeof courseOrId === 'string') {
      courseId = courseOrId;
      const course = courses.find(c => c._id === courseOrId || c.id === courseOrId);
      courseName = course?.title || "این دوره";
    }

    if (!courseId) {
      console.error("❌ No ID found!");
      return;
    }

    setDeleteModal({
      isOpen: true,
      itemId: courseId,
      itemName: courseName
    });
  };

  const confirmDelete = async () => {
    if (!deleteModal.itemId) {
      console.error("❌ No itemId in deleteModal!");
      cancelDelete();
      return;
    }

    try {
      console.log("🗑️ Deleting course with ID:", deleteModal.itemId);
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

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const reorderedCourses = Array.from(courses);
    const [movedCourse] = reorderedCourses.splice(result.source.index, 1);
    reorderedCourses.splice(result.destination.index, 0, movedCourse);

    const updatedOrder = reorderedCourses.map((course, index) => ({
      id: course._id || course.id,
      order: index + 1,
    }));

    try {
      await api.put("admin/courses/reorder", { courses: updatedOrder });
      await fetchItems(currentPage);
    } catch (error) {
      console.error("❌ خطا در تغییر ترتیب:", error);
    }
  };

  const inputClass =
    "w-full px-3 py-2 text-gray-600 text-xl rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <>
      <div className="py-3 md:py-6">
        <h2 className="text-xl md:text-2xl font-semibold text-gray-700 mb-4 text-center md:text-right">
          مدیریت دوره‌ها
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
              + افزودن دوره
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg flex justify-between items-center">
          <span>{error}</span>
          <button onClick={clearError} className="text-red-900 font-bold">
            ✕
          </button>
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
              <Droppable droppableId="courses-list">
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="space-y-3"
                  >
                    {courses.map((course, index) => (
                      <Draggable
                        key={course._id || course.id}
                        draggableId={String(course._id || course.id)}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`bg-white p-4 rounded-lg shadow flex items-center gap-4 ${snapshot.isDragging ? "opacity-50" : ""
                              }`}
                          >
                            <CgMenuGridO className="text-gray-400 text-2xl" />
                            <img
                              src={getImageUrl(course.image)}
                              alt={course.title}
                              className="w-16 h-16 object-cover rounded"
                              onError={(e) => e.target.src = "https://via.placeholder.com/150"}
                            />
                            <div className="flex-1">
                              <h3 className="font-semibold text-2xl">
                                {course.title}
                              </h3>
                              <p className="text-gray-600 text-2xl">
                                {course.summary?.slice(0, 60)}...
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
            <CoursesTable
              filteredCourses={filteredItems}
              handleEdit={handleEdit}
              handleDelete={handleDeleteClick}
            />
          )}
        </>
      )}

      {!isDragMode && totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-4 py-2 rounded ${page === currentPage
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 hover:bg-gray-300"
                }`}
            >
              {page}
            </button>
          ))}
        </div>
      )}

      <CoursesManageModal
        formData={formData}
        setFormData={setFormData}
        inputClass={inputClass}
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

export default CoursesManager;

import React, { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import api from "../utils/api";
import io from "socket.io-client";

function CoursesOrderManager() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/courses");
      const sorted = (response.data.courses || []).sort((a, b) => a.order - b.order);
      setCourses(sorted);
    } catch (error) {
      console.error("❌ Error fetching courses:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const items = Array.from(courses);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const updatedItems = items.map((item, index) => ({
      ...item,
      order: index,
    }));

    setCourses(updatedItems);

    try {
      setSaving(true);
      await api.put("/admin/courses/reorder", {
        orders: updatedItems.map((item) => ({ 
          id: item._id, 
          order: item.order 
        })),
      });

      // ✅ اطلاع‌رسانی به کلاینت‌ها
      const socket = io("http://localhost:5000");
      socket.emit("coursesUpdated");
      socket.disconnect();

      console.log("✅ Order saved successfully!");
    } catch (error) {
      console.error("❌ Error saving order:", error);
      alert("خطا در ذخیره ترتیب");
      fetchCourses();
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center text-gray-600 text-xl py-8">
        در حال بارگذاری...
      </div>
    );
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-semibold text-gray-700 mb-4">
        مرتب‌سازی دوره‌ها
      </h2>

      {saving && (
        <div className="bg-blue-100 text-blue-700 p-3 rounded-lg mb-4">
          در حال ذخیره...
        </div>
      )}

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="courses">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="space-y-3"
            >
              {courses.map((course, index) => (
                <Draggable
                  key={course._id}
                  draggableId={course._id}
                  index={index}
                >
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      className={`p-4 bg-white rounded-lg shadow-md border-2 transition-all ${
                        snapshot.isDragging
                          ? "border-blue-500 shadow-xl"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <span className="text-gray-400 font-bold text-lg">
                            #{index + 1}
                          </span>
                          <div>
                            <h3 className="font-semibold text-lg">
                              {course.title}
                            </h3>
                            <p className="text-gray-500 text-sm">
                              {course.summary?.substring(0, 60)}...
                            </p>
                          </div>
                        </div>
                        <div className="text-gray-400 cursor-move">
                          ≡
                        </div>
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
    </div>
  );
}

export default CoursesOrderManager;

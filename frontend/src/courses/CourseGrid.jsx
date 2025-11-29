import CourseCard from "./CourseCard";

function CourseGrid({ 
  courses, 
  setModalData, 
  shopCount, 
  setShopCount, 
  itemCounts, 
  setItemCounts, 
  isAuthenticated 
}) {
  if (!courses.length) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-6 my-12">
        <div className="text-8xl">📚</div>
        <p className="text-gray-500 text-2xl">هیچ دوره‌ای یافت نشد</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 my-12">
      {courses.map((course, index) => (
        <div
          key={course._id || course.id}
          className="animate-fadeIn"
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          <CourseCard
            course={course}
            setModalData={setModalData}
            shopCount={shopCount}
            setShopCount={setShopCount}
            itemCounts={itemCounts}
            setItemCounts={setItemCounts}
            isAuthenticated={isAuthenticated}
          />
        </div>
      ))}
    </div>
  );
}

export default CourseGrid;

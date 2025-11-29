import React from 'react'

function CourseHero() {
  return (
    <section className="p-6 md:p-10 mb-8 text-white w-full relative m-auto text-center rounded-xl overflow-hidden">
      <div className="absolute inset-0">
                <img src="public/assets/Group-1723.svg" alt="" className="w-full h-full object-cover opacity-60" />
            </div>
      <div className="relative z-10 py-10 px-4">
        <h1 className="text-2xl md:text-4xl font-bold mb-4">
        دوره‌های متافیزیک و بیداری معنوی
      </h1>
      <p className=" text-xl md:text-2xl mb-6 max-w-2xl mx-auto">
         این بخش، مجموعه‌ی کاملی از دوره‌های آموزشی رشد شخصی و معنوی است.
        از مقدماتی تا پیشرفته، همه چیز اینجاست.
      </p>
      </div>
    </section>
  );
}

export default CourseHero

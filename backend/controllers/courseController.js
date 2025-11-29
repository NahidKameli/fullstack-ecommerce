import Course from "../models/Course.js";

// Get all active courses
export const getAllCourses = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 6, 
      category, 
      search, 
      filter, 
      all = 'false' 
    } = req.query;

    const query = { isActive: true };

    // ✅ جستجو
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    // ✅ دسته‌بندی
    if (category) {
      query.category = category;
    }

    // ✅ فیلترهای خاص
    if (filter && filter !== 'all') {
      switch (filter) {
        case 'popular':
          query.popular = true;
          break;
        case 'newest':
          query.newest = true;
          break;
        case 'cheapest':
          query.cheapest = true;
          break;
      }
    }

    // ✅ اگه all=true → همه رو برگردون
    if (all === 'true') {
      const courses = await Course.find(query)
        .sort({ order: 1, createdAt: -1 });
      
      return res.json({
        courses,
        total: courses.length,
      });
    }

    // ✅ صفحه‌بندی
    const skip = (page - 1) * limit;
    const courses = await Course.find(query)
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ order: 1, createdAt: -1 });

    const total = await Course.countDocuments(query);

    res.json({
      courses,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
    });

  } catch (error) {
    console.error("❌ Error in getAllCourses:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get course by ID
export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: "دوره یافت نشد" });
    }
    
    if (!course.isActive) {
      return res.status(403).json({ message: "دوره غیرفعال است" });
    }

    res.json(course);
  } catch (error) {
    console.error("❌ Error in getCourseById:", error);
    res.status(500).json({ message: error.message });
  }
};

// Featured courses
export const getFeaturedCourses = async (req, res) => {
  try {
    const courses = await Course.find({ 
      isActive: true, 
      isFeatured: true 
    })
      .sort({ rating: -1, studentsCount: -1 })
      .limit(6);
    
    res.json({ courses });
  } catch (error) {
    console.error("❌ Error in getFeaturedCourses:", error);
    res.status(500).json({ message: error.message });
  }
};

import Course from "../../models/Course.js";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ تابع کمکی برای ذخیره Base64
const saveBase64Image = (base64String, folder) => {
  if (!base64String || !base64String.startsWith("data:image")) {
    return null;
  }

  try {
    const base64Data = base64String.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");
    const filename = `${folder}-${Date.now()}.jpg`;

    const uploadDir = path.join(__dirname, `../../public/uploads/${folder}`);

    // ✅ اگه پوشه نبود، بساز
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filepath = path.join(uploadDir, filename);
    fs.writeFileSync(filepath, buffer);

    return `/uploads/${folder}/${filename}`;
  } catch (error) {
    console.error("❌ Error saving image:", error);
    return null;
  }
};

// ✅ Reorder courses
export const reorderCourses = async (req, res) => {
  try {
    console.log("📥 Reorder request received");
    console.log("📦 Body:", req.body);

    const { courses } = req.body;

    // ✅ چک اعتبار
    if (!courses || !Array.isArray(courses)) {
      return res.status(400).json({
        message: "داده‌های ارسالی نامعتبر است",
      });
    }

    // ✅ به‌روزرسانی
    const updatePromises = courses.map(({ id, _id, order }) => {
      const courseId = id || _id;

      if (!courseId) {
        console.error("❌ Missing ID:", { id, _id });
        throw new Error("Course ID is missing");
      }

      console.log(`📝 Updating course ${courseId} to order ${order}`);

      return Course.findByIdAndUpdate(courseId, { order }, { new: true });
    });

    const results = await Promise.all(updatePromises);
    console.log(`✅ Updated ${results.length} courses`);

    // ✅ Socket Emit
    if (req.io) {
      req.io.emit("coursesUpdated");
    }

    res.json({
      success: true,
      message: "ترتیب با موفقیت ذخیره شد",
      updated: results.length,
    });
  } catch (error) {
    console.error("❌ Reorder Error:", error);
    res.status(500).json({
      success: false,
      message: "خطا در ذخیره ترتیب",
      error: error.message,
    });
  }
};

// ✅ Get admin courses با pagination + sorting
export const getAdminCourses = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, active } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (active !== undefined) {
      query.isActive = active === "true";
    }

    const courses = await Course.find(query)
      .sort({ order: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Course.countDocuments(query);

    res.json({
      courses,
      totalPages: Math.ceil(total / limit),
      currentPage: +page,
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Create course با validation کامل
export const createAdminCourse = async (req, res) => {
  try {
    console.log("📥 Create course request:", req.body);

    const { title, summary, description, price, duration, image } = req.body;

    const missingFields = [];
    if (!title?.trim()) missingFields.push("عنوان");
    if (!summary?.trim()) missingFields.push("خلاصه");
    if (!description?.trim()) missingFields.push("توضیحات");
    if (price === undefined || price === null || price === "")
      missingFields.push("قیمت");
    if (!image?.trim()) missingFields.push("تصویر");

    if (missingFields.length > 0) {
      console.log("❌ Missing fields:", missingFields);
      return res.status(400).json({
        message: `فیلدهای زیر الزامی هستند: ${missingFields.join("، ")}`,
        missingFields,
      });
    }

    const priceNum = Number(price);
    if (isNaN(priceNum) || priceNum < 0) {
      return res.status(400).json({
        message: "قیمت باید عدد مثبت باشد",
      });
    }

    if (
      req.body.oldPrice !== undefined &&
      req.body.oldPrice !== null &&
      req.body.oldPrice !== ""
    ) {
      const oldPriceNum = Number(req.body.oldPrice);
      if (isNaN(oldPriceNum) || oldPriceNum < 0) {
        return res.status(400).json({
          message: "قیمت قدیمی باید عدد مثبت باشد",
        });
      }
    }

    // ✅ ذخیره تصویر
    let imagePath = image.trim();
    if (image.startsWith("data:image")) {
      const savedPath = saveBase64Image(image, "courses");
      if (savedPath) {
        imagePath = savedPath;
        console.log("✅ Image saved:", imagePath);
      } else {
        return res.status(400).json({
          message: "خطا در ذخیره تصویر",
        });
      }
    }

    const lastCourse = await Course.findOne().sort({ order: -1 });

    const course = new Course({
      title: title.trim(),
      summary: summary.trim(),
      description: description.trim(),
      price: priceNum,
      oldPrice: req.body.oldPrice ? Number(req.body.oldPrice) : null,
      discount: req.body.discount || false,
      image: imagePath,
      duration: duration ? duration.trim() : "", // ✅ اصلاح شد
      newest: req.body.newest || false,
      popular: req.body.popular || false,
      cheapest: req.body.cheapest || false,
      isActive: req.body.isActive !== undefined ? req.body.isActive : true,
      instructor: req.user.id,
      order: lastCourse ? lastCourse.order + 1 : 0,
      links: req.body.links || [],
    });

    await course.save();

    console.log("✅ Course created:", course._id);
    res.status(201).json(course);
  } catch (error) {
    console.error("❌ Create course error:", error);

    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        message: "خطا در اعتبارسنجی داده‌ها",
        errors,
      });
    }

    res.status(400).json({
      message: error.message || "خطا در ایجاد دوره",
    });
  }
};

// ✅ Update course
export const updateAdminCourse = async (req, res) => {
  try {
    console.log("📝 Update course:", req.params.id);
    console.log("📦 Data:", req.body);

    if (req.body.price !== undefined) {
      const priceNum = Number(req.body.price);
      if (isNaN(priceNum) || priceNum < 0) {
        return res.status(400).json({
          message: "قیمت باید عدد مثبت باشد",
        });
      }
      req.body.price = priceNum;
    }

    if (
      req.body.oldPrice !== undefined &&
      req.body.oldPrice !== null &&
      req.body.oldPrice !== ""
    ) {
      const oldPriceNum = Number(req.body.oldPrice);
      if (isNaN(oldPriceNum) || oldPriceNum < 0) {
        return res.status(400).json({
          message: "قیمت قدیمی باید عدد مثبت باشد",
        });
      }
      req.body.oldPrice = oldPriceNum;
    }

    // ✅ اگه تصویر جدید ارسال شده، ذخیره کن
    if (req.body.image && req.body.image.startsWith("data:image")) {
      const savedPath = saveBase64Image(req.body.image, "courses");
      if (savedPath) {
        req.body.image = savedPath;
        console.log("✅ New image saved:", savedPath);
      }
    }

    // ✅ به‌روزرسانی لینک‌ها (اصلاح شد)
    const updateData = { ...req.body };
    
    // اگه links ارسال شده، اعتبارسنجی کن
    if (req.body.links) {
      if (!Array.isArray(req.body.links)) {
        return res.status(400).json({
          message: "لینک‌ها باید آرایه باشند",
        });
      }
      
      // چک کردن ساختار هر لینک
      const invalidLinks = req.body.links.filter(
        link => !link.title || !link.url
      );
      
      if (invalidLinks.length > 0) {
        return res.status(400).json({
          message: "هر لینک باید عنوان و URL داشته باشد",
        });
      }
      
      updateData.links = req.body.links;
      console.log("✅ Links will be updated:", updateData.links);
    }

    const course = await Course.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!course) {
      return res.status(404).json({ message: "دوره یافت نشد" });
    }

    console.log("✅ Course updated:", course._id);
    console.log("🔗 Links saved:", course.links);
    
    res.json(course);
  } catch (error) {
    console.error("❌ Update course error:", error);

    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        message: "خطا در اعتبارسنجی داده‌ها",
        errors,
      });
    }

    res.status(400).json({
      message: error.message || "خطا در به‌روزرسانی دوره",
    });
  }
};

// ✅ Delete course
export const deleteAdminCourse = async (req, res) => {
  try {
    console.log("🗑️ Delete course:", req.params.id);

    const course = await Course.findByIdAndDelete(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "دوره یافت نشد" });
    }

    console.log("✅ Course deleted:", req.params.id);
    res.json({
      message: "دوره با موفقیت حذف شد",
      deletedCourse: course,
    });
  } catch (error) {
    console.error("❌ Delete course error:", error);
    res.status(500).json({
      message: error.message || "خطا در حذف دوره",
    });
  }
};

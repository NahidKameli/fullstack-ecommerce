// controllers/admin/adminSubliminalController.js
import Subliminal from "../../models/Subliminal.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ تابع کمکی برای ذخیره Base64 به عنوان فایل
const saveBase64Image = (base64String, folder = 'subliminals') => {
  if (!base64String || !base64String.startsWith('data:image')) {
    return base64String; // اگه مسیر فایل باشه، همون رو برگردون
  }

  try {
    const matches = base64String.match(/^data:image\/(\w+);base64,(.+)$/);
    if (!matches) throw new Error("فرمت Base64 نامعتبر است");

    const extension = matches[1];
    const data = matches[2];
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${extension}`;
    
    const uploadDir = path.join(__dirname, "../../public/uploads", folder);
    
    // ✅ ساخت پوشه اگه وجود نداره
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, fileName);
    fs.writeFileSync(filePath, Buffer.from(data, 'base64'));

    console.log(`✅ Image saved: /uploads/${folder}/${fileName}`);
    return `/uploads/${folder}/${fileName}`;
  } catch (error) {
    console.error("❌ Error saving image:", error);
    throw error;
  }
};

// ✅ تابع کمکی برای حذف فایل
const deleteImageFile = (imagePath) => {
  if (!imagePath || imagePath.startsWith('http') || imagePath.startsWith('data:')) {
    return;
  }

  try {
    const fullPath = path.join(__dirname, "../../public", imagePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      console.log(`🗑️ Image deleted: ${imagePath}`);
    }
  } catch (error) {
    console.error("❌ Error deleting image:", error);
  }
};

export const reorderSubliminals = async (req, res) => {
  try {
    console.log("📥 Reorder request received");
    console.log("📦 Body:", req.body);

    const { subliminals } = req.body;

    if (!subliminals || !Array.isArray(subliminals)) {
      return res.status(400).json({ 
        message: "داده‌های ارسالی نامعتبر است" 
      });
    }

    const updatePromises = subliminals.map(({ id, _id, order }) => {
      const subliminalId = id || _id;
      
      if (!subliminalId) {
        console.error("❌ Missing ID:", { id, _id });
        throw new Error("Subliminal ID is missing");
      }

      console.log(`📝 Updating subliminal ${subliminalId} to order ${order}`);
      
      return Subliminal.findByIdAndUpdate(
        subliminalId,
        { order }, 
        { new: true }
      );
    });

    const results = await Promise.all(updatePromises);
    console.log(`✅ Updated ${results.length} subliminals`);

    if (req.io) {
      req.io.emit("subliminalsUpdated");
    }

    res.json({ 
      success: true,
      message: "ترتیب با موفقیت ذخیره شد",
      updated: results.length 
    });

  } catch (error) {
    console.error("❌ Reorder Error:", error);
    res.status(500).json({ 
      success: false,
      message: "خطا در ذخیره ترتیب",
      error: error.message 
    });
  }
};

export const getAdminSubliminals = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, all = 'false' } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (all === 'true') {
      const subliminals = await Subliminal.find(query).sort({ order: 1, createdAt: -1 });
      return res.json({
        data: subliminals,
        total: subliminals.length,
        totalPages: 1,
        currentPage: 1,
      });
    }

    const subliminals = await Subliminal.find(query)
      .sort({ order: 1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Subliminal.countDocuments(query);

    res.json({
      data: subliminals,
      totalPages: Math.ceil(total / limit),
      currentPage: +page,
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Create با ذخیره تصویر
export const createAdminSubliminal = async (req, res) => {
  try {
    const subliminalData = { ...req.body };

    // ✅ ذخیره تصویر اگه Base64 باشه
    if (subliminalData.image) {
      subliminalData.image = saveBase64Image(subliminalData.image, 'subliminals');
    }

    const subliminal = new Subliminal(subliminalData);
    await subliminal.save();
    
    console.log("✅ Subliminal created:", subliminal._id);
    res.status(201).json(subliminal);
  } catch (error) {
    console.error("❌ Create error:", error);
    res.status(400).json({ message: error.message });
  }
};

// ✅ Update با ذخیره تصویر
export const updateAdminSubliminal = async (req, res) => {
  try {
    const subliminalData = { ...req.body };

    // ✅ حذف تصویر قبلی اگه تصویر جدید Base64 باشه
    if (subliminalData.image && subliminalData.image.startsWith('data:image')) {
      const oldSubliminal = await Subliminal.findById(req.params.id);
      if (oldSubliminal?.image) {
        deleteImageFile(oldSubliminal.image);
      }
      subliminalData.image = saveBase64Image(subliminalData.image, 'subliminals');
    }

    const subliminal = await Subliminal.findByIdAndUpdate(
      req.params.id,
      subliminalData,
      { new: true, runValidators: true }
    );

    if (!subliminal) {
      return res.status(404).json({ message: "سابلیمینال یافت نشد" });
    }

    console.log("✅ Subliminal updated:", subliminal._id);
    res.json(subliminal);
  } catch (error) {
    console.error("❌ Update error:", error);
    res.status(400).json({ message: error.message });
  }
};

// ✅ Delete با حذف فایل تصویر
export const deleteAdminSubliminal = async (req, res) => {
  try {
    const subliminal = await Subliminal.findById(req.params.id);
    
    if (!subliminal) {
      return res.status(404).json({ message: "سابلیمینال یافت نشد" });
    }

    // ✅ حذف تصویر از سرور
    if (subliminal.image) {
      deleteImageFile(subliminal.image);
    }

    await Subliminal.findByIdAndDelete(req.params.id);
    
    console.log("✅ Subliminal deleted:", req.params.id);
    res.json({ message: "سابلیمینال با موفقیت حذف شد" });
  } catch (error) {
    console.error("❌ Delete error:", error);
    res.status(500).json({ message: error.message });
  }
};

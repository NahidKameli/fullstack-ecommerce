import Article from "../../models/Article.js";
import fs from "fs";
import path from "path";
import multer from "multer";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ تنظیمات Multer برای عکس کاور
const coverStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(process.cwd(), 'public', 'uploads', 'articles');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueName = `article-${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

export const uploadCover = multer({
  storage: coverStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('فقط فایل‌های تصویری مجاز هستند'), false);
    }
  }
});

// ✅ تنظیمات Multer برای عکس‌های محتوا (Quill)
const contentStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(process.cwd(), 'public', 'uploads', 'articles', 'content');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueName = `content-${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

export const uploadContent = multer({
  storage: contentStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('فقط فایل‌های تصویری مجاز هستند'), false);
    }
  }
});

// ✅ آپلود عکس محتوا (Quill)
export const uploadContentImage = async (req, res) => {
  try {
    console.log("📤 Upload Content Image Request");

    if (!req.file) {
      return res.status(400).json({ message: "فایلی آپلود نشده" });
    }

    // ✅ فقط relative path برگردون
    const imageUrl = `/uploads/articles/content/${req.file.filename}`;
    console.log("✅ Content image uploaded:", imageUrl);

    res.json({ url: imageUrl });
  } catch (error) {
    console.error("❌ Upload error:", error);
    res.status(500).json({ message: error.message });
  }
};

// ✅ ایجاد مقاله
export const createAdminArticle = async (req, res) => {
  try {
    console.log("📦 Body:", req.body);
    console.log("📎 File:", req.file);

    const { title, summary, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: "عنوان و محتوا الزامی است" });
    }

    const articleData = {
      title,
      summary: summary || "",
      content,
      image: req.file ? `/uploads/articles/${req.file.filename}` : null,
    };

    const article = await Article.create(articleData);
    console.log("✅ Created:", article._id);
    
    res.status(201).json(article);
  } catch (error) {
    console.error("❌ Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// ✅ ویرایش مقاله
export const updateAdminArticle = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("✏️ Updating:", id);

    const article = await Article.findById(id);
    if (!article) {
      return res.status(404).json({ message: "مقاله یافت نشد" });
    }

    // ✅ اگه عکس جدید آپلود شده، عکس قدیمی رو حذف کن
    if (req.file && article.image) {
      const oldImagePath = path.join(process.cwd(), 'public', article.image);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
        console.log("🗑️ Old image deleted:", article.image);
      }
    }

    const updateData = {
      title: req.body.title,
      summary: req.body.summary,
      content: req.body.content,
    };

    if (req.file) {
      updateData.image = `/uploads/articles/${req.file.filename}`;
    }

    const updatedArticle = await Article.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    console.log("✅ Updated:", updatedArticle._id);
    res.json(updatedArticle);
  } catch (error) {
    console.error("❌ Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// ✅ لیست مقالات
export const getAdminArticles = async (req, res) => {
  try {
    const articles = await Article.find().sort({ createdAt: -1 });
    res.json(articles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ حذف مقاله
export const deleteAdminArticle = async (req, res) => {
  try {
    const { id } = req.params;
    const article = await Article.findById(id);

    if (!article) {
      return res.status(404).json({ message: "مقاله یافت نشد" });
    }

    // ✅ حذف عکس کاور
    if (article.image) {
      const imagePath = path.join(process.cwd(), 'public', article.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
        console.log("🗑️ Cover image deleted");
      }
    }

    await Article.findByIdAndDelete(id);
    res.json({ message: "مقاله حذف شد" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

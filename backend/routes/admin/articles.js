import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from 'url';
import {
  getAdminArticles,
  createAdminArticle,
  updateAdminArticle,
  deleteAdminArticle,
  uploadContentImage,
} from "../../controllers/admin/adminArticleController.js";
import { protect, admin } from "../../middleware/auth.js";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Multer برای عکس کاور
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(process.cwd(), "public", "uploads", "articles");
    
    console.log("📁 Cover Image Upload Path:", uploadPath);
    
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
      console.log("✅ Created directory:", uploadPath);
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const filename = "article-" + uniqueSuffix + path.extname(file.originalname);
    console.log("📝 Cover Image Filename:", filename);
    cb(null, filename);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("فقط فایل‌های تصویری مجاز هستند"));
    }
  },
});

// ✅ Multer برای عکس‌های محتوا (Quill) - اصلاح شده!
const contentImageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    // ✅ اضافه شد public/
    const uploadPath = path.join(process.cwd(), "public", "uploads", "articles", "content");
    
    console.log("📁 Content Image Upload Path:", uploadPath);
    
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
      console.log("✅ Created directory:", uploadPath);
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const filename = "content-" + uniqueSuffix + path.extname(file.originalname);
    console.log("📝 Content Image Filename:", filename);
    cb(null, filename);
  },
});

const uploadContent = multer({
  storage: contentImageStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("فقط فایل‌های تصویری مجاز هستند"));
    }
  },
});

// ✅ Routes
router.get("/", protect, admin, getAdminArticles);
router.post("/", protect, admin, upload.single("coverImage"), createAdminArticle);
router.put("/:id", protect, admin, upload.single("coverImage"), updateAdminArticle);
router.delete("/:id", protect, admin, deleteAdminArticle);

router.post("/upload-image", protect, admin, uploadContent.single("image"), uploadContentImage);

export default router;

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import http from "http";
import { Server } from "socket.io";
import rateLimit from "express-rate-limit";
import helmet from "helmet";

// Middleware ها
import { protect, admin } from "./middleware/auth.js";

// Models
import "./models/User.js";
import "./models/Otp.js";

// User Routes
import authRoutes from "./routes/auth.js";
import courseRoutes from "./routes/courses.js";
import subliminalRoutes from "./routes/subliminals.js";
import eventRoutes from "./routes/events.js";
import articleRoutes from "./routes/articles.js";
import contactRoutes from "./routes/contacts.js";
import paymentRoutes from "./routes/payment.js";
import userRoutes from "./routes/users.js";
import transactionRoutes from "./routes/transactions.js";

// Admin Routes
import adminSubliminalRoutes from "./routes/admin/subliminals.js";
import adminCourseRoutes from "./routes/admin/courses.js";
import adminEventRoutes from "./routes/admin/events.js";
import adminArticleRoutes from "./routes/admin/articles.js";
import adminContactRoutes from "./routes/admin/contacts.js";
import adminUserRoutes from "./routes/admin/users.js";
import adminTransactionRoutes from "./routes/admin/transactions.js";

// ✅ بارگذاری Environment Variables
dotenv.config();

// ✅ بررسی متغیرهای حیاتی
const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET', 'CLIENT_URL'];
requiredEnvVars.forEach((varName) => {
  if (!process.env[varName]) {
    console.error(`❌ Missing environment variable: ${varName}`);
    process.exit(1);
  }
});

// ✅ چک طول JWT_SECRET
if (process.env.JWT_SECRET.length < 32) {
  console.error('❌ JWT_SECRET must be at least 32 characters!');
  console.error('💡 Generate a strong secret: openssl rand -base64 64');
  process.exit(1);
}

console.log('✅ All environment variables loaded');
console.log('🌍 Environment:', process.env.NODE_ENV || 'development');

const app = express();
const server = http.createServer(app);

// ✅ تنظیمات امنیتی دستی (بدون Helmet)
app.disable('x-powered-by');

// ✅ Rate Limiting عمومی (100 request در 15 دقیقه)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'تعداد درخواست‌های شما بیش از حد مجاز است',
  standardHeaders: true,
  legacyHeaders: false,
});

// ✅ Rate Limiting برای Authentication (5 تلاش در 15 دقیقه)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'تلاش‌های زیاد برای ورود! لطفاً بعداً تلاش کنید',
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
});

// ✅ Socket.IO با تنظیمات Production
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"]
  },
  pingTimeout: 60000,
  pingInterval: 25000
});

io.on("connection", (socket) => {
  console.log("✅ User connected:", socket.id);

  socket.on("joinRoom", (room) => {
    // ✅ امنیت: بررسی معتبر بودن room
    if (!room || typeof room !== 'string' || room.length > 100) {
      socket.emit("error", { message: "نام اتاق نامعتبر است" });
      return;
    }
    
    socket.join(room);
    console.log(`🔵 User ${socket.id} joined room: ${room}`);
  });

  socket.on("sendMessage", (data) => {
    if (!data || !data.room || !data.message) {
      socket.emit("error", { message: "داده‌های ناقص" });
      return;
    }
    io.to(data.room).emit("receiveMessage", data.message);
  });

  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);
  });
});

// ✅ CORS باید اول باشه
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
  optionsSuccessStatus: 200
}));

app.use(helmet({
  crossOriginResourcePolicy: false, // برای فایل‌های static در صورت نیاز
  contentSecurityPolicy: false      // خاموش، مگر CSP می‌خواهی دستی تنظیم کنی
}));

// ✅ Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ✅ Cookie parser
app.use(cookieParser());

// ✅ Request Timeout
app.use((req, res, next) => {
  req.setTimeout(30000); // 30 ثانیه
  res.setTimeout(30000);
  next();
});

// ✅ Static Files با محدودیت پسوند
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsPath = path.join(__dirname, "public", "uploads");

const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.mp3', '.mp4', '.pdf', '.zip'];

app.use('/uploads', (req, res, next) => {
  const ext = path.extname(req.path).toLowerCase();
  
  if (!allowedExtensions.includes(ext)) {
    return res.status(403).json({ message: 'فرمت فایل مجاز نیست' });
  }
  
  next();
}, express.static(uploadsPath));

// ✅ لاگ درخواست‌ها (فقط Development)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`\n🔵 ${req.method} ${req.path}`);
    console.log('🍪 Cookie exists:', !!req.cookies.accessToken);
    next();
  });
}

// ✅ Database Connection با بهینه‌سازی
const dbOptions = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
};

mongoose
  .connect(process.env.MONGO_URI, dbOptions)
  .then(() => {
    console.log("✅ MongoDB Connected Successfully");
    console.log(`📦 Database: ${mongoose.connection.name}`);
  })
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err);
    process.exit(1);
  });

// Event Handlers برای MongoDB
mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️ MongoDB disconnected. Attempting to reconnect...');
});

mongoose.connection.on('reconnected', () => {
  console.log('✅ MongoDB reconnected');
});

// ✅ Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Server is running",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// ✅ اعمال Rate Limiting عمومی به همه API ها (قبل از Routes)
app.use('/api', limiter);

// 🟢 Public Routes
app.use("/api/auth/login", authLimiter); 
app.use("/api/auth/register", authLimiter); 
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/subliminals", subliminalRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/payment", paymentRoutes);

// 🟡 Protected User Routes
app.use("/api/users", protect, userRoutes);
app.use("/api/transactions", protect, transactionRoutes);

// 🔴 Admin Routes
app.use("/api/admin/subliminals", protect, admin, adminSubliminalRoutes);
app.use("/api/admin/courses", protect, admin, adminCourseRoutes);
app.use("/api/admin/events", protect, admin, adminEventRoutes);
app.use("/api/admin/articles", protect, admin, adminArticleRoutes);
app.use("/api/admin/contacts", protect, admin, adminContactRoutes);
app.use("/api/admin/users", protect, admin, adminUserRoutes);
app.use("/api/admin/transactions", protect, admin, adminTransactionRoutes);

// ⚠️ 404 Handler
app.use((req, res) => {
  res.status(404).json({ 
    message: "مسیر یافت نشد",
    path: req.path 
  });
});

// ⚠️ Error Handler بهبود یافته
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  
  if (err.name === 'ValidationError') {
    return res.status(400).json({ 
      message: 'خطای اعتبارسنجی',
      errors: Object.values(err.errors).map(e => e.message)
    });
  }
  
  if (err.name === 'CastError') {
    return res.status(400).json({ 
      message: 'شناسه نامعتبر است' 
    });
  }
  
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({ 
      message: `این ${field} قبلاً ثبت شده است` 
    });
  }
  
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ 
      message: 'توکن نامعتبر است' 
    });
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ 
      message: 'توکن منقضی شده است' 
    });
  }
  
  res.status(err.status || 500).json({
    message: err.message || "خطای داخلی سرور",
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ✅ Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 API base: http://localhost:${PORT}/api`);
  console.log(`🔌 Socket.IO ready`);
  console.log(`🛡  Rate limiting active`);
  console.log(`🌐 CORS allowed origin: ${process.env.CLIENT_URL}`);
});

// ✅ Graceful Shutdown
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

async function gracefulShutdown() {
  console.log('\n⚠️  Shutting down gracefully...');
  
  server.close(() => {
    console.log('✅ HTTP server closed');
  });
  
  io.close(() => {
    console.log('✅ Socket.IO closed');
  });
  
  try {
    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error during shutdown:', err);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown();
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  gracefulShutdown();
});

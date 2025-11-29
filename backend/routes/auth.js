import express from "express";
import { 
  sendOtp, 
  verifyOtp, 
  login,          
  logout,        
  refreshToken,    
  getProfile,
  forgotPassword,
  verifyResetOtp,
  resetPassword    
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// 🟢 Public routes
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);
router.post("/login", login);
router.post("/refresh", refreshToken);

// 🟡 Protected routes
router.get("/me", protect, getProfile);
router.post("/logout", logout);

// 🆕 Forgot Password Routes
router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/reset-password", resetPassword);

export default router;

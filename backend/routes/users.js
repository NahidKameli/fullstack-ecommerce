// backend/routes/users.js
import express from "express";
import {
  getProfile,        
  updateProfile,     
  checkAuthStatus,
  getUserStats,
  changePassword, 
  getMyPurchases,
  checkPurchaseStatus,
} from "../controllers/userController.js";
import { protect, optionalAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/auth-status", optionalAuth, checkAuthStatus);
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.get("/stats", protect, getUserStats);
router.put("/change-password", protect, changePassword);
router.get("/purchases", protect, getMyPurchases);
router.get("/check-purchase/:type/:itemId", protect, checkPurchaseStatus);


export default router;

import express from "express";
import { 
  getAdminUsers,
  toggleUserStatus,
  updateUser,
  deleteUser,
  toggleUserBlock
} from "../../controllers/admin/adminUserController.js";
import { protect, admin } from "../../middleware/auth.js";

const router = express.Router();

// ✅ لیست کاربران
router.get("/", protect, admin, getAdminUsers);
router.patch("/:id/block", protect, admin, toggleUserBlock);

// ✅ تغییر وضعیت
router.patch("/:id/toggle", protect, admin, async (req, res) => {
  await toggleUserStatus(req, res);
  req.io?.emit('dataUpdated', { type: 'users' });
});

// ✅ ویرایش
router.put("/:id", protect, admin, async (req, res) => {
  await updateUser(req, res);
  req.io?.emit('dataUpdated', { type: 'users' });
});

// ✅ حذف
router.delete("/:id", protect, admin, async (req, res) => {
  await deleteUser(req, res);
  req.io?.emit('dataUpdated', { type: 'users' });
});

export default router;

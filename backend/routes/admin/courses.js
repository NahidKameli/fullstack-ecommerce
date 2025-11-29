import express from "express";
import {
  getAdminCourses,
  createAdminCourse,
  updateAdminCourse,
  deleteAdminCourse,
  reorderCourses,
} from "../../controllers/admin/adminCourseController.js";
import { protect, admin } from "../../middleware/auth.js";

const router = express.Router();

router.get("/", protect, admin, getAdminCourses);

router.post("/", protect, admin, async (req, res) => {
  await createAdminCourse(req, res);
  req.io.emit('dataUpdated', { type: 'courses' });
});

router.put("/reorder", protect, admin, reorderCourses);

router.put("/:id", protect, admin, async (req, res) => {
  await updateAdminCourse(req, res);
  req.io.emit('dataUpdated', { type: 'courses' });
});

router.delete("/:id", protect, admin, async (req, res) => {
  await deleteAdminCourse(req, res);
  req.io.emit('dataUpdated', { type: 'courses' });
});

export default router;

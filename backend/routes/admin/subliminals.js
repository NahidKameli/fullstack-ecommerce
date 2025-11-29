import express from "express";
import {
  getAdminSubliminals,
  createAdminSubliminal,
  updateAdminSubliminal,
  deleteAdminSubliminal,
  reorderSubliminals,
} from "../../controllers/admin/adminSubliminalController.js";
import { protect, admin } from "../../middleware/auth.js";

const router = express.Router();

router.get("/", protect, admin, getAdminSubliminals);

router.post("/", protect, admin, async (req, res) => {
  await createAdminSubliminal(req, res);
  req.io.emit('dataUpdated', { type: 'subliminals' });
});

router.put("/reorder", protect, admin, reorderSubliminals);

router.put("/:id", protect, admin, async (req, res) => {
  await updateAdminSubliminal(req, res);
  req.io.emit('dataUpdated', { type: 'subliminals' });
});

router.delete("/:id", protect, admin, async (req, res) => {
  await deleteAdminSubliminal(req, res);
  req.io.emit('dataUpdated', { type: 'subliminals' });
});

export default router;

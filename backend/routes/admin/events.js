import express from "express";
import {
  getAdminEvents,
  createAdminEvent,
  updateAdminEvent,
  deleteAdminEvent,
} from "../../controllers/admin/adminEventController.js";
import { protect, admin } from "../../middleware/auth.js";

const router = express.Router();

router.get("/", protect, admin, getAdminEvents);

router.post("/", protect, admin, async (req, res) => {
  await createAdminEvent(req, res);
  req.io.emit('dataUpdated', { type: 'events' });
});

router.put("/:id", protect, admin, async (req, res) => {
  await updateAdminEvent(req, res);
  req.io.emit('dataUpdated', { type: 'events' });
});

router.delete("/:id", protect, admin, async (req, res) => {
  await deleteAdminEvent(req, res);
  req.io.emit('dataUpdated', { type: 'events' });
});

export default router;

// routes/events.js
import express from "express";
import {
  getAllEvents,
  getEventById,
  getUpcomingEvents,
  registerForEvent,
  cancelEventRegistration,
} from "../controllers/eventController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", getAllEvents);
router.get("/upcoming", getUpcomingEvents);
router.get("/:id", getEventById);
router.post("/:id/register", protect, registerForEvent);
router.delete("/:id/register", protect, cancelEventRegistration);

export default router;
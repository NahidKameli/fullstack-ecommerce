import express from "express";
import {
  getAllSubliminals,
  getSubliminalById,
  registerForSubliminal,
  cancelSubliminalRegistration,
  getFeaturedSubliminals,
} from "../controllers/subliminalController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", getAllSubliminals);
router.get("/featured", getFeaturedSubliminals);
router.get("/:id", getSubliminalById);
router.post("/:id/register", protect, registerForSubliminal);
router.delete("/:id/register", protect, cancelSubliminalRegistration);

export default router;
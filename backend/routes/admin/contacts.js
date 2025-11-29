import express from "express";
import {
  getAdminContacts,
  markContactAsRead,
  approveContact, 
  deleteContact,
} from "../../controllers/admin/adminContactController.js";
import { protect, admin } from "../../middleware/auth.js";

const router = express.Router();

router.get("/", protect, admin, getAdminContacts);
router.patch("/:id/read", protect, admin, markContactAsRead);
router.patch("/:id/approve", protect, admin, approveContact); 
router.delete("/:id", protect, admin, deleteContact);

export default router;

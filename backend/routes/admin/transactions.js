import express from "express";
import {
  getAdminTransactions,
  updateAdminTransactionStatus,
  getAdminTransactionStats,
} from "../../controllers/admin/adminTransactionController.js";
import { protect, admin } from "../../middleware/auth.js";

const router = express.Router();

router.get("/", protect, admin, getAdminTransactions);
router.get("/stats", protect, admin, getAdminTransactionStats);

router.patch("/:id/status", protect, admin, async (req, res) => {
  await updateAdminTransactionStatus(req, res);
  req.io.emit('dataUpdated', { type: 'transactions' });
});

export default router;

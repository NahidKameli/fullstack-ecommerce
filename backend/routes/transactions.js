// routes/transactions.js
import express from "express";
import {
  getUserTransactions,
  getUserTransactionById,
} from "../controllers/transactionController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, getUserTransactions);
router.get("/:id", protect, getUserTransactionById);

export default router;
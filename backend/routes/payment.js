import express from "express";
import {
  createPayment,
  verifyPayment,
  getTransactionStatus,
} from "../controllers/paymentController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/create", protect, createPayment);
router.get("/verify", verifyPayment); // callback
router.get("/status/:transactionId", protect, getTransactionStatus);

export default router;
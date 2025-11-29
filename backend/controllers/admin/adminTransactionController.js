import Transaction from "../../models/Transaction.js";
import User from "../../models/User.js";

// Get all transactions (admin)
export const getAdminTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    const query = {};

    if (status) query.status = status;
    if (search) {
      query.$or = [
        { transactionId: { $regex: search, $options: "i" } },
        { paymentMethod: { $regex: search, $options: "i" } },
      ];
    }

    const transactions = await Transaction.find(query)
      .populate("userId", "name email mobile")
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Transaction.countDocuments(query);

    console.log("📊 Transactions:", transactions.length);
    console.log("📊 Total:", total);
    console.log("📊 Sample transaction:", transactions[0]);

    res.json({
      transactions,
      totalPages: Math.ceil(total / limit),
      currentPage: +page,
      total: total
    });
  } catch (error) {
    console.error("Admin transactions error:", error);
    res.status(500).json({ message: "خطا در دریافت تراکنش‌ها" });
  }
};

// Update transaction status
export const updateAdminTransactionStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate("userId", "name");

    if (!transaction) {
      return res.status(404).json({ message: "تراکنش یافت نشد" });
    }

    // اگر پرداخت کامل شد → به خرید کاربر اضافه کن
    if (status === "completed") {
      const user = await User.findById(transaction.userId);
      if (user) {
        const existing = user.purchases.find(
          (p) => p.transactionId && p.transactionId.toString() === transaction._id.toString()
        );

        if (!existing) {
          user.purchases.push({
            type: transaction.type,
            itemId: transaction.itemId,
            transactionId: transaction._id,
            purchasedAt: new Date(),
          });
          await user.save();
        }
      }
    }

    res.json({ message: "وضعیت تراکنش به‌روزرسانی شد", transaction });
  } catch (error) {
    res.status(500).json({ message: "خطا در به‌روزرسانی" });
  }
};

// Get transaction statistics
export const getAdminTransactionStats = async (req, res) => {
  try {
    const totalTransactions = await Transaction.countDocuments();
    const completed = await Transaction.countDocuments({ status: "completed" });
    const pending = await Transaction.countDocuments({ status: "pending" });
    const failed = await Transaction.countDocuments({ status: "failed" });

    const revenue = await Transaction.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, total: { $sum: "$finalAmount" } } },
    ]);

    res.json({
      totalTransactions,
      completed,
      pending,
      failed,
      totalRevenue: revenue[0]?.total || 0,
    });
  } catch (error) {
    res.status(500).json({ message: "خطا در آمار" });
  }
};
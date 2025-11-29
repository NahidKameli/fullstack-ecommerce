import Transaction from "../models/Transaction.js";

// Get user transactions
export const getUserTransactions = async (req, res) => {
  try {
    // ✅ req.user کل object هست، پس باید req.user._id بگیریم
    console.log("📡 Fetching transactions for user:", req.user._id);

    const transactions = await Transaction.find({ 
      userId: req.user._id  // ✅ اینجا _id استفاده می‌کنیم
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    console.log(`✅ Found ${transactions.length} transactions`);

    res.json(transactions);
  } catch (error) {
    console.error("❌ Get user transactions error:", error);
    res.status(500).json({ 
      message: "خطا در دریافت تراکنش‌ها",
      error: error.message 
    });
  }
};

// Get transaction by ID (user)
export const getUserTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).lean();

    if (!transaction) {
      return res.status(404).json({ message: "تراکنش یافت نشد" });
    }

    res.json(transaction);
  } catch (error) {
    console.error("❌ Get transaction error:", error);
    res.status(500).json({ 
      message: "خطا در دریافت تراکنش",
      error: error.message 
    });
  }
};

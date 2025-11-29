import User from "../models/User.js";
import Transaction from "../models/Transaction.js";
import Course from "../models/Course.js";
import Event from "../models/Event.js";
import Subliminal from "../models/Subliminal.js";

// ✅ 1. دریافت پروفایل
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("purchasedCourses", "title price")
      .populate("purchasedSubliminals", "title price")
      .populate("purchasedEvents", "title price");

    if (!user) {
      return res.status(404).json({ message: "کاربر یافت نشد" });
    }

    res.json(user);
  } catch (error) {
    console.error("❌ خطا در getProfile:", error);
    res.status(500).json({ message: "خطای سرور", error: error.message });
  }
};

// ✅ 2. آپدیت پروفایل
export const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    console.log("📝 Update request:", { name, email });

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "کاربر یافت نشد" });
    }

    // چک email تکراری
    if (email && email !== user.email) {
      const existingEmail = await User.findOne({ email });
      if (existingEmail) {
        return res.status(400).json({ 
          message: "این ایمیل قبلاً استفاده شده است" 
        });
      }
    }

    // آپدیت فیلدها
    if (name) user.name = name;
    if (email) user.email = email;

    const updatedUser = await user.save();

    console.log("✅ Profile updated successfully");

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      mobile: updatedUser.mobile,
      role: updatedUser.role,
      isVerified: updatedUser.isVerified,
    });
  } catch (error) {
    console.error("❌ خطا در updateProfile:", error);
    res.status(500).json({ message: "خطای سرور", error: error.message });
  }
};

// ✅ 3. دریافت آمار کاربر
export const getUserStats = async (req, res) => {
  try {
    const userId = req.user._id;

    console.log("📊 Calculating stats for:", userId);

    // دریافت کاربر با خریدها
    const user = await User.findById(userId)
      .populate("purchasedCourses")
      .populate("purchasedSubliminals")
      .populate("purchasedEvents")
      .select("-password");

    if (!user) {
      return res.status(404).json({ message: 'کاربر یافت نشد' });
    }

    // محاسبه تراکنش‌ها
    let totalSpent = 0;
    let successfulTransactions = 0;
    let pendingTransactions = 0;

    try {
      // تراکنش‌های موفق
      const completedTransactions = await Transaction.find({ 
        userId, 
        status: 'completed' 
      });
      
      successfulTransactions = completedTransactions.length;
      totalSpent = completedTransactions.reduce((sum, t) => sum + (t.amount || 0), 0);

      // تراکنش‌های در انتظار
      pendingTransactions = await Transaction.countDocuments({ 
        userId, 
        status: 'pending' 
      });

    } catch (err) {
      console.log("⚠️ Transaction calculation issue:", err.message);
    }

    // آمار نهایی
    const stats = {
      memberSince: user.createdAt,
      isVerified: user.isVerified,
      
      // خریدها
      totalPurchases: successfulTransactions,
      totalSpent,
      totalCourses: user.purchasedCourses?.length || 0,
      totalSubliminals: user.purchasedSubliminals?.length || 0,
      totalEvents: user.purchasedEvents?.length || 0,
      
      // تراکنش‌ها
      successfulTransactions,
      pendingTransactions,
      
      // جزئیات
      courses: user.purchasedCourses || [],
      subliminals: user.purchasedSubliminals || [],
      events: user.purchasedEvents || [],
    };

    console.log("✅ Stats calculated successfully");

    res.json({ stats });
  } catch (error) {
    console.error('❌ Error in getUserStats:', error);
    res.status(500).json({ 
      message: 'خطا در دریافت آمار', 
      error: error.message 
    });
  }
};

// ✅ 4. چک احراز هویت
export const checkAuthStatus = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "کاربر احراز هویت نشده",
        isAuthenticated: false,
      });
    }

    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "کاربر یافت نشد",
        isAuthenticated: false,
      });
    }

    res.json({
      isAuthenticated: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error("❌ خطا در checkAuthStatus:", error);
    res.status(500).json({
      message: "خطای سرور",
      error: error.message,
      isAuthenticated: false,
    });
  }
};

// ✅ 5. تغییر رمز عبور
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    console.log("🔐 Password change request for user:", req.user._id);

    // اعتبارسنجی ورودی‌ها
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        message: "رمز عبور فعلی و جدید الزامی است" 
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ 
        message: "رمز عبور جدید باید حداقل ۶ کاراکتر باشد" 
      });
    }

    // دریافت کاربر (با پسورد)
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "کاربر یافت نشد" });
    }

    // بررسی صحت رمز فعلی
    const isMatch = await user.comparePassword(currentPassword);
    
    if (!isMatch) {
      return res.status(400).json({ 
        message: "رمز عبور فعلی اشتباه است" 
      });
    }

    // تنظیم رمز جدید
    user.password = newPassword;
    await user.save();

    console.log("✅ Password changed successfully");

    res.json({ 
      message: "رمز عبور با موفقیت تغییر یافت" 
    });

  } catch (error) {
    console.error("❌ خطا در changePassword:", error);
    res.status(500).json({ 
      message: "خطای سرور", 
      error: error.message 
    });
  }
};

export const getMyPurchases = async (req, res) => {
  try {
    console.log("📥 Fetching purchases for user:", req.user._id);

    const transactions = await Transaction.find({
      userId: req.user._id,
      status: 'completed'
    })
    .sort({ createdAt: -1 })
    .select('items amount createdAt refId');

    console.log("✅ Transactions found:", transactions.length);

    const purchases = await Promise.all(
      transactions.map(async (t) => {
        console.log("🔍 Processing transaction:", t._id);
        
        const items = await Promise.all(
          t.items.map(async (item) => {
            let itemData = null;

            if (item.itemType === 'course') {
              itemData = await Course.findById(item.itemId)
                .select('title price image telegramLink links');
              console.log("🔎 Course found:", itemData?.title);
              console.log("🔗 Course links:", itemData?.links);
            } else if (item.itemType === 'event') {
              itemData = await Event.findById(item.itemId)
                .select('title price image telegramLink');
            } else if (item.itemType === 'subliminal') {
              itemData = await Subliminal.findById(item.itemId)
                .select('title price image telegramLink');
            }

            // ✅ فیکس: برای Course، آرایه کامل رو بفرست
            return {
              type: item.itemType,
              title: item.title || itemData?.title,
              price: item.price,
              image: itemData?.image,
              telegramLink: itemData?.telegramLink || item.telegramLink,
              links: item.itemType === 'course' && itemData?.links 
                ? itemData.links  // ← آرایه کامل با title و url
                : []
            };
          })
        );

        return {
          transactionId: t._id,
          date: t.createdAt,
          amount: t.amount,
          refId: t.refId,
          items
        };
      })
    );

    console.log("📤 Sending purchases:", purchases.length);

    res.json({ purchases });
  } catch (error) {
    console.error('❌ Error getting purchases:', error);
    res.status(500).json({ message: 'خطا در دریافت خریدها' });
  }
};


// ✅ 7. چک خرید تکراری (برای جلوگیری از افزودن به سبد)
export const checkPurchaseStatus = async (req, res) => {
  try {
    const { type, itemId } = req.params;

    console.log("🔍 Checking purchase:", { type, itemId, userId: req.user._id });

    const alreadyPurchased = await Transaction.findOne({
      userId: req.user._id,
      'items.itemId': itemId,
      status: 'completed'
    });

    res.json({
      purchased: !!alreadyPurchased,
      message: alreadyPurchased 
        ? "شما قبلاً این محصول را خریداری کرده‌اید" 
        : "محصول قابل خرید است"
    });

  } catch (error) {
    console.error("❌ Error checking purchase:", error);
    res.status(500).json({ 
      message: "خطای سرور", 
      error: error.message 
    });
  }
};




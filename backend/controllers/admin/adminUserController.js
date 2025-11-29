import User from "../../models/User.js";
import bcrypt from "bcryptjs";

// ✅ لیست کاربران (با جستجو و فیلتر)
export const getAdminUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, role, active } = req.query;
    let query = {};

    // جستجو در نام و ایمیل
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { mobile: { $regex: search, $options: "i" } }
        ]
      };
    }

    // فیلتر بر اساس نقش
    if (role) query.role = role;

    // فیلتر بر اساس وضعیت فعال/غیرفعال
    if (active !== undefined) query.isActive = active === "true";

    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: +page,
      total,
    });
  } catch (error) {
    console.error("❌ Admin users error:", error);
    res.status(500).json({ message: "خطا در دریافت کاربران" });
  }
};

// ✅ بلاک/فعال کردن کاربر
export const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: "کاربر یافت نشد" });
    }

    // تغییر وضعیت
    user.isActive = !user.isActive;
    await user.save();

    console.log(`✅ User ${user._id} status changed to: ${user.isActive}`);

    res.json({ 
      message: `کاربر با موفقیت ${user.isActive ? "فعال" : "غیرفعال"} شد`,
      user: {
        _id: user._id,
        name: user.name,
        isActive: user.isActive
      }
    });
  } catch (error) {
    console.error("❌ Toggle status error:", error);
    res.status(500).json({ message: "خطا در تغییر وضعیت" });
  }
};

// ✅ ویرایش کاربر
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, role, password } = req.body;

    console.log("📝 Updating user:", id, req.body);

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "کاربر یافت نشد" });
    }

    // ✅ بررسی تکراری بودن ایمیل
    if (email && email !== user.email) {
      const existingEmail = await User.findOne({ email, _id: { $ne: id } });
      if (existingEmail) {
        return res.status(400).json({ message: "این ایمیل قبلاً ثبت شده است" });
      }
      user.email = email;
    }

    // ✅ بررسی تکراری بودن موبایل
    if (phone && phone !== user.mobile) {
      const existingMobile = await User.findOne({ mobile: phone, _id: { $ne: id } });
      if (existingMobile) {
        return res.status(400).json({ message: "این شماره موبایل قبلاً ثبت شده است" });
      }
      user.mobile = phone;
    }

    // ✅ بررسی نقش معتبر
    if (role && !["user", "admin"].includes(role)) {
      return res.status(400).json({ message: "نقش باید یکی از مقادیر user یا admin باشد" });
    }

    // ✅ به‌روزرسانی فیلدها
    if (name) user.name = name;
    if (role) user.role = role;

    // ✅ اگر رمز عبور جدید فرستاده شده، هش کن
    if (password && password.trim() !== "") {
      user.password = await bcrypt.hash(password, 10);
      console.log("🔒 Password updated for user:", id);
    }

    await user.save();

    // ✅ بدون پسورد برگردون
    const updatedUser = await User.findById(id).select("-password");

    console.log("✅ User updated successfully:", updatedUser._id);

    res.json(updatedUser);
  } catch (error) {
    console.error("❌ Update user error:", error);
    res.status(500).json({ message: "خطا در ویرایش کاربر" });
  }
};

// ✅ حذف کاربر
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    console.log("🗑️ Deleting user:", id);

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "کاربر یافت نشد" });
    }

    // ✅ جلوگیری از حذف خودت (اگر ادمینی)
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(403).json({ message: "نمی‌توانید خودتان را حذف کنید" });
    }

    await User.findByIdAndDelete(id);

    console.log("✅ User deleted successfully:", id);

    res.json({ message: "کاربر با موفقیت حذف شد" });
  } catch (error) {
    console.error("❌ De user error:", error);
    res.status(500).json({ message: "خطا در حذف کاربر" });
  }
};

// ✅ جلوگیری از Self-Block
export const toggleUserBlock = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    // 🚫 جلوگیری از Block کردن خودت
    if (req.user._id.toString() === id) {
      return res.status(403).json({
        success: false,
        message: 'شما نمی‌توانید خودتان را مسدود کنید'
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'کاربر یافت نشد'
      });
    }

    // Toggle block status
    user.isBlocked = !user.isBlocked;
    
    if (user.isBlocked) {
      user.blockedReason = reason || 'بدون دلیل';
    } else {
      user.blockedReason = null;
    }

    await user.save();

    res.json({
      success: true,
      message: user.isBlocked ? 'کاربر مسدود شد' : 'مسدودیت برطرف شد',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isBlocked: user.isBlocked,
        blockedReason: user.blockedReason
      }
    });
  } catch (error) {
    console.error('❌ Error in toggleUserBlock:', error);
    res.status(500).json({
      success: false,
      message: 'خطا در تغییر وضعیت کاربر'
    });
  }
};


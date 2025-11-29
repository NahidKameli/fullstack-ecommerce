import User from "../models/User.js";
import Otp from "../models/Otp.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { sendOtpSms } from "../utils/sendOtpSms.js";

// ✅ فقط یک بار تعریف کن
const generateAccessToken = (userId, role) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
};

const generateRefreshToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// ✅ ارسال OTP
export const sendOtp = async (req, res) => {
  try {
    console.log("📥 Body received:", req.body);
    console.log("📥 mobile:", req.body.mobile);
    const { mobile } = req.body;

    if (!mobile) {
      return res.status(400).json({ message: "موبایل الزامی است" });
    }

    // ✅ فقط موبایل قبول کن
    const isMobile = /^09\d{9}$/.test(mobile);

    if (!isMobile) {
      return res.status(400).json({
        message: "فقط ورود با موبایل امکان‌پذیر است",
      });
    }

    // ✅ 🎯 اینجا چک کن کاربر قبلا ثبت‌نام کرده؟
    const existingUser = await User.findOne({ mobile });
    if (existingUser) {
      return res.status(400).json({
        message: "این شماره قبلاً ثبت‌نام کرده است",
      });
    }

    // ✅ چک OTP قبلی
    const existingOtp = await Otp.findOne({ contact: mobile });
    if (existingOtp) {
      if (existingOtp.expiresAt > new Date()) {
        return res.status(400).json({
          message: "کد قبلی هنوز معتبر است",
        });
      }
      await Otp.findByIdAndDelete(existingOtp._id);
    }

    // ✅ تولید OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`📱 OTP for ${mobile}: ${otpCode}`);

    // ✅ ذخیره
    await Otp.create({
      mobile,
      code: otpCode,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      type: "verification",
      isUsed: false,
    });

    // ✅ ارسال SMS
    const smsResult = await sendOtpSms(mobile, otpCode);

    if (!smsResult.success) {
      console.error("❌ SMS failed:", smsResult.message);
      return res.status(500).json({ message: "خطا در ارسال پیامک" });
    }

    console.log("✅ SMS sent successfully");

    res.json({
      message: "کد تأیید به موبایل شما ارسال شد",
      mobile,
    });
  } catch (error) {
    console.error("❌ Error in sendOtp:", error);
    res.status(500).json({ message: "خطا در ارسال کد" });
  }
};

// ✅ تأیید OTP و ثبت‌نام
export const verifyOtp = async (req, res) => {
  try {
    console.log("\n🔵 POST /api/auth/verify-otp");
    console.log("📦 Body received:", req.body);

    const { contact, otp, name, password } = req.body;

    console.log("✅ Extracted:", {
      contact,
      otp,
      name,
      passwordLength: password?.length,
    });

    if (!contact || !otp || !name || !password) {
      console.log("❌ Missing fields!");
      return res.status(400).json({ message: "تمام فیلدها الزامی است" });
    }

    // ✅ تشخیص ایمیل یا موبایل
    const isEmail = contact.includes("@");

    // ✅ یافتن OTP
    const otpRecord = await Otp.findOne({ 
      mobile: isEmail ? undefined : contact, 
      code: otp  
    });
    console.log("🔍 OTP Record found:", !!otpRecord);

    if (!otpRecord) {
      console.log("❌ No OTP record for this contact");
      return res.status(400).json({ message: "کد تأیید یافت نشد" });
    }

    // ✅ چک انقضا
    if (otpRecord.expiresAt < new Date()) {
      console.log("❌ OTP expired");
      await Otp.findByIdAndDelete(otpRecord._id);
      return res.status(400).json({ message: "کد تأیید منقضی شده است" });
    }

    // ✅ چک استفاده شده
    if (otpRecord.isUsed) {
      console.log("❌ OTP already used");
      return res.status(400).json({ message: "این کد قبلاً استفاده شده است" });
    }

    // ✅ مقایسه OTP
    console.log("🔍 Comparing:", { stored: otpRecord.code, received: otp });

    if (otpRecord.code !== otp) {
      console.log("❌ OTP mismatch!");
      return res.status(400).json({ message: "کد تأیید نامعتبر است" });
    }

    console.log("✅ OTP is valid!");

    // ❌ 🎯 این چک رو حذف کردم (چون قبلاً در sendOtp انجام شده)
    // let user = await User.findOne(
    //   isEmail ? { email: contact } : { mobile: contact }
    // );
    // if (user) {
    //   return res.status(400).json({ message: "این کاربر قبلاً ثبت‌نام کرده است" });
    // }

    // ✅ ایجاد کاربر جدید (مستقیم)
    const user = await User.create({
      name,
      email: isEmail ? contact : undefined,
      mobile: !isEmail ? contact : undefined,
      password: password,
      role: "user",
    });

    console.log("✅ User created:", user._id);

    // ✅ علامت‌گذاری OTP به عنوان استفاده شده
    otpRecord.isUsed = true;
    await otpRecord.save();

    // ✅ تولید توکن‌ها
    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save();

    // ✅ ست کردن کوکی‌ها
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
    });

    console.log("✅ Registration complete! Cookies set");

    res.json({
      message: "ثبت‌نام موفقیت‌آمیز",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("❌ Error in verifyOtp:", error);
    res.status(500).json({ message: "خطا در تأیید کد" });
  }
};

// باقی توابع (login, logout, ...) بدون تغییر باقی می‌مونن
export const refreshToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "No refresh token",
      });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.userId);

    if (!user || user.refreshToken !== refreshToken) {
      return res.status(403).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    const newAccessToken = generateAccessToken(user._id, user.role);

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 60 * 1000,
    });

    res.json({ success: true });
  } catch (error) {
    console.error("❌ Refresh error:", error.message);
    res.status(401).json({
      success: false,
      message: "Invalid refresh token",
    });
  }
};

export const login = async (req, res) => {
  console.log("🔵 LOGIN CONTROLLER CALLED");

  try {
    const { identifier, email, mobile, password } = req.body;
    const contactValue = identifier || email || mobile;

    console.log("📧 Contact:", contactValue);

    if (!contactValue || !password) {
      return res.status(400).json({
        success: false,
        message: "لطفا ایمیل/موبایل و رمز عبور را وارد کنید",
      });
    }

    const user = await User.findOne({
      $or: [
        { email: contactValue },
        { mobile: contactValue },
        { phone: contactValue },
      ],
    }).select("+password");

    if (!user) {
      console.log("❌ User not found");
      return res.status(401).json({
        success: false,
        message: "ایمیل/موبایل یا رمز عبور اشتباه است",
      });
    }

    console.log("✅ User found:", user.email);

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      console.log("❌ Password invalid");
      return res.status(401).json({
        success: false,
        message: "ایمیل/موبایل یا رمز عبور اشتباه است",
      });
    }

    console.log("✅ Password valid");

    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save();

    const baseCookieOptions = {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
    };

    res.cookie("accessToken", accessToken, {
      ...baseCookieOptions,
      maxAge: 60 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      ...baseCookieOptions,
      maxAge: 60 * 60 * 1000,
    });

    console.log("✅ Login successful!");

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("❌ Login error:", error);
    res.status(500).json({
      success: false,
      message: "خطا در ورود به سیستم",
    });
  }
};

export const logout = async (req, res) => {
  try {
    if (req.user?._id) {
      await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
    }

    res.clearCookie("accessToken", { path: "/" });
    res.clearCookie("refreshToken", { path: "/" });

    res.json({ success: true, message: "خروج موفق" });
  } catch (error) {
    console.error("❌ Logout error:", error);
    res.status(500).json({
      success: false,
      message: "خطا در خروج",
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    console.log("🔍 getProfile called, user:", req.user?._id);

    if (!req.user) {
      return res.status(404).json({
        success: false,
        message: "کاربر یافت نشد",
      });
    }

    res.json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        mobile: req.user.mobile,
        role: req.user.role,
      },
    });
  } catch (error) {
    console.error("❌ getProfile error:", error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت اطلاعات کاربر",
    });
  }
};

export const checkAuthStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "کاربر یافت نشد" });
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("❌ Error in checkAuthStatus:", error);
    res.status(500).json({ message: "خطا در بررسی وضعیت" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, email, mobile } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { name, email, mobile },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "کاربر یافت نشد" });
    }

    res.json({ message: "پروفایل به‌روزرسانی شد", user });
  } catch (error) {
    console.error("❌ Error in updateProfile:", error);
    res.status(500).json({ message: "خطا در به‌روزرسانی" });
  }
};

// ✅ 1. درخواست فراموشی رمز (ارسال OTP)
export const forgotPassword = async (req, res) => {
  try {
    const { identifier } = req.body;

    if (!identifier) {
      return res.status(400).json({ message: "ایمیل یا موبایل الزامی است" });
    }

    console.log("🔍 Looking for user:", identifier);

    // ✅ پیدا کردن کاربر
    const user = await User.findOne({
      $or: [
        { email: identifier },
        { mobile: identifier }
      ]
    });

    if (!user) {
      return res.status(404).json({ message: "کاربر یافت نشد" });
    }

    // ✅ حذف OTP قبلی
    await Otp.deleteMany({ 
      mobile: user.mobile || identifier,
      type: 'password-reset'
    });

    // ✅ تولید OTP جدید
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`🔐 Reset OTP for ${user.mobile || identifier}: ${otpCode}`);

    // ✅ ذخیره OTP
    await Otp.create({
      userId: user._id,
      mobile: user.mobile || identifier,
      code: otpCode,
      type: 'password-reset',
      expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 دقیقه
      isUsed: false
    });

    // ✅ ارسال SMS (فقط برای موبایل)
    if (user.mobile) {
      const smsResult = await sendOtpSms(user.mobile, otpCode);
      if (!smsResult.success) {
        console.error("❌ SMS failed:", smsResult.message);
      }
    }

    console.log("✅ Reset OTP sent");

    res.json({
      message: "کد تأیید ارسال شد",
      userId: user._id.toString()
    });

  } catch (error) {
    console.error("❌ Error in forgotPassword:", error);
    res.status(500).json({ message: "خطا در ارسال کد" });
  }
};

// ✅ 2. تأیید OTP برای ریست
export const verifyResetOtp = async (req, res) => {
  try {
    const { userId, code } = req.body;

    if (!userId || !code) {
      return res.status(400).json({ message: "اطلاعات ناقص است" });
    }

    console.log("🔍 Verifying reset OTP:", { userId, code });

    // ✅ پیدا کردن OTP
    const otpRecord = await Otp.findOne({
      userId,
      code,
      type: 'password-reset',
      isUsed: false
    });

    if (!otpRecord) {
      return res.status(400).json({ message: "کد نامعتبر است" });
    }

    // ✅ چک انقضا
    if (otpRecord.expiresAt < new Date()) {
      await Otp.findByIdAndDelete(otpRecord._id);
      return res.status(400).json({ message: "کد منقضی شده است" });
    }

    console.log("✅ OTP verified");

    res.json({ 
      message: "کد تأیید شد",
      success: true 
    });

  } catch (error) {
    console.error("❌ Error in verifyResetOtp:", error);
    res.status(500).json({ message: "خطا در تأیید کد" });
  }
};

// ✅ 3. تنظیم رمز جدید
export const resetPassword = async (req, res) => {
  try {
    const { userId, code, newPassword } = req.body;

    if (!userId || !code || !newPassword) {
      return res.status(400).json({ message: "اطلاعات ناقص است" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "رمز عبور باید حداقل 6 کاراکتر باشد" });
    }

    console.log("🔐 Resetting password for:", userId);

    // ✅ پیدا کردن OTP
    const otpRecord = await Otp.findOne({
      userId,
      code,
      type: 'password-reset',
      isUsed: false
    });

    if (!otpRecord) {
      return res.status(400).json({ message: "کد نامعتبر است" });
    }

    // ✅ چک انقضا
    if (otpRecord.expiresAt < new Date()) {
      await Otp.findByIdAndDelete(otpRecord._id);
      return res.status(400).json({ message: "کد منقضی شده است" });
    }

    // ✅ پیدا کردن کاربر
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "کاربر یافت نشد" });
    }

    // ✅ تغییر رمز
    user.password = newPassword;  // ← pre-save hook خودش hash می‌کنه
    await user.save();

    // ✅ علامت‌گذاری OTP به عنوان استفاده شده
    otpRecord.isUsed = true;
    await otpRecord.save();

    console.log("✅ Password reset successful");

    res.json({ 
      message: "رمز عبور با موفقیت تغییر کرد",
      success: true 
    });

  } catch (error) {
    console.error("❌ Error in resetPassword:", error);
    res.status(500).json({ message: "خطا در تغییر رمز" });
  }
};

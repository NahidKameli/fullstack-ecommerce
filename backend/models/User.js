import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, "نام الزامی است"],
    trim: true,
    minlength: [2, "نام باید حداقل 2 کاراکتر باشد"]},
  email: { type: String, unique: true, sparse: true, trim: true, lowercase: true,validate: {
      validator: function(v) {
        // اگه خالی بود، پاس کن (چون sparse است)
        return !v || /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(v);
      },
      message: 'فرمت ایمیل نامعتبر است' }},
  mobile: {  type: String,  unique: true,  sparse: true,  trim: true, validate: {
      validator: function(v) {
        // اگه خالی بود، پاس کن
        return !v || /^09\d{9}$/.test(v);
      },
      message: 'شماره موبایل باید با 09 شروع شود و 11 رقم باشد'}},
  password: { type: String,  required: [true, "رمز عبور الزامی است"]
    // ⚠️ minlength اینجا کار نمی‌کنه چون قبل از hash چک نمیشه
    // باید در Controller چک کنی
},
  role: { type: String,  enum: ["user", "admin"],  default: "user" },
  isActive: { type: Boolean,  default: true },
  isBlocked: { type: Boolean,  default: false },
  blockedAt: { type: Date,  default: null },
  blockedReason: { type: String,  default: '' },
  isVerified: { type: Boolean, default: false },
  purchasedCourses: [{ type: mongoose.Schema.Types.ObjectId,  ref: 'Course'}],
  purchasedSubliminals: [{ type: mongoose.Schema.Types.ObjectId,  ref: 'Subliminal'}],
  purchasedEvents: [{ type: mongoose.Schema.Types.ObjectId,  ref: 'Event'}],
  createdAt: { type: Date, default: Date.now }
}, { 
  timestamps: true 
});

// ✅ Hash password قبل از save
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  
  // ✅ چک طول password قبل از hash
  if (this.password.length < 8) {
    throw new Error('رمز عبور باید حداقل 8 کاراکتر باشد');
  }
  
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// ✅ متد برای مقایسه پسورد
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// ✅ متد برای چک کردن دسترسی (اختیاری)
userSchema.methods.hasAccess = function() {
  return this.isActive && !this.isBlocked && this.isVerified;
};

export default mongoose.model("User", userSchema);

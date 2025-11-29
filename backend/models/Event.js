import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  summary: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, required: true },
  date: { type: Date, required: true },
  dateDisplay: { type: String, required: false },
  location: { type: String, required: true },
  price: { type: Number, required: true, min: [0, 'قیمت نمی‌تواند منفی باشد'] },
  registeredUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  isActive: { type: Boolean, default: true },
  organizer: { type: String, required: true },
  requirements: [String],
  order: { type: Number, default: 0 },
  telegramLink: { type: String, required: false }, // ✅ اختیاری
  requiresVerification: { type: Boolean, default: true },
  capacity: { type: Number, default: null, min: [0, 'ظرفیت نمی‌تواند منفی باشد']},
  registeredCount: { type: Number, default: 0, min: [0, 'تعداد ثبت‌نام نمی‌تواند منفی باشد']}
}, { timestamps: true });

// ✅ متد برای بررسی ظرفیت
eventSchema.methods.hasAvailableCapacity = function(requestedQuantity = 1) {
  // اگر capacity نباشه یا null باشه = نامحدود
  if (this.capacity === null || this.capacity === undefined) return true;
  
  return (this.registeredCount + requestedQuantity) <= this.capacity;
};

// ✅ متد برای افزایش تعداد ثبت‌نام
eventSchema.methods.incrementRegistered = async function(quantity = 1) {
  this.registeredCount += quantity;
  return await this.save();
};

// ✅ متد برای کاهش تعداد (در صورت لغو)
eventSchema.methods.decrementRegistered = async function(quantity = 1) {
  this.registeredCount = Math.max(0, this.registeredCount - quantity);
  return await this.save();
};

// ✅ Virtual برای محاسبه جاهای باقی‌مانده
eventSchema.virtual('availableSeats').get(function() {
  if (this.capacity === null || this.capacity === undefined) return null; // نامحدود
  return Math.max(0, this.capacity - this.registeredCount);
});

// ✅ اضافه کردن virtuals به JSON
eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

export default mongoose.model("Event", eventSchema);
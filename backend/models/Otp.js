import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
  userId: {type: mongoose.Schema.Types.ObjectId,ref: 'User',required: false},
  mobile: {
    type: String,  // ← تغییر از Number به String
    required: true,
    validate: {
      validator: function(v) {
        return /^09\d{9}$/.test(v);
      },
      message: 'فرمت موبایل نامعتبر است'}},
  code: {type: String,required: true},
  type: {type: String,enum: ['verification', 'password-reset'],default: 'verification'},
  isUsed: {type: Boolean,default: false},
  expiresAt: {type: Date,required: true}

}, {timestamps: true});

// حذف خودکار OTP‌های منقضی شده
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('Otp', otpSchema);

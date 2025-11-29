import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true, 
      index: true 
    },
    amount: { type: Number, required: true },
    finalAmount: { type: Number, required: true },
    status: { 
      type: String,
      enum: ["pending", "completed", "failed", "cancelled"],
      required: true
    },
    authority: { type: String, required: true, unique: true },
    refId: { type: String },
    description: { type: String },
    
    items: [{
      itemType: { 
        type: String, 
        enum: ["course", "event", "subliminal"],  // ✅ حروف کوچک
        required: true 
      },
      itemId: { 
        type: mongoose.Schema.Types.ObjectId, 
        required: true
      },
      title: String, 
      price: Number, 
      quantity: Number,
      links: [String],  // ✅ برای لینک‌ها
      telegramLink: String,
      requiresVerification: Boolean
    }],
    
    verificationMessage: {
      shown: { type: Boolean, default: false },
      text: { type: String }
    }
  },
  {
    timestamps: true,
  }
);

transactionSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("Transaction", transactionSchema);

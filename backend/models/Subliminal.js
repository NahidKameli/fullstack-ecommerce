import mongoose from "mongoose";

const subliminalSchema = new mongoose.Schema({
  title: { type: String, required: true },
  summary: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, required: true },
  price: { type: Number, required: true, min: [0, 'قیمت نمی‌تواند منفی باشد'] },
  oldPrice: { type: Number, default: null, min: [0, 'قیمت نمی‌تواند منفی باشد'] },
  discount: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  registeredUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  organizer: { type: String, default: "admin" },
  order: { type: Number, default: 0 },
  telegramLink: { type: String, required: false }
}, { timestamps: true });

export default mongoose.model("Subliminal", subliminalSchema);
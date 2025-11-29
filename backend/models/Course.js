import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  summary: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: [0, 'قیمت نمی‌تواند منفی باشد']},
  oldPrice: { type: Number, default: null, min: [0, 'قیمت قدیمی نمی‌تواند منفی باشد']},
  discount: { type: Boolean, default: false },
  image: { type: String, required: true },
  duration: { type: String, required: false, default: '' },
  newest: { type: Boolean, default: false },
  popular: { type: Boolean, default: false },
  cheapest: { type: Boolean, default: false },
  registeredUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  organizer: { type: String, default: "admin" },
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  links: [{
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    icon: { type: String, enum: ['telegram', 'whatsapp', 'file', 'link', 'youtube'], default: 'telegram'}
  }]
}, { timestamps: true });

export default mongoose.model("Course", courseSchema);

// backend/controllers/contactController.js
import Contact from "../models/contact.js";

export const submitContact = async (req, res) => {
  try {
    const { name, email, mobile, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: "فیلدهای ضروری را پر کنید" });
    }

    const contact = new Contact({
      name,
      email,
      mobile,
      subject,
      message,
    });

    await contact.save();

    res.status(201).json({
      success: true,
      message: "پیام شما با موفقیت ارسال شد",
    });
  } catch (error) {
    console.error("Contact submit error:", error);
    res.status(500).json({ success: false, message: "خطا در ارسال پیام" });
  }
};
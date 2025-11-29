import express from "express";
import Contact from "../models/contact.js";

const router = express.Router();

// ✅ دریافت پیام‌های تایید شده
router.get("/", async (req, res) => {
  try {
    const { approved } = req.query;
    
    console.log("📥 GET /contact - approved:", approved);

    // اگر approved=true باشه، فقط تایید شده‌ها رو برگردون
    const filter = approved === "true" ? { isApproved: true } : {};
    
    const contacts = await Contact.find(filter)
      .sort({ createdAt: -1 })
      .select("name email message createdAt");

    console.log(`✅ Found ${contacts.length} contacts`);

    res.json(contacts);
  } catch (error) {
    console.error("❌ Error fetching contacts:", error);
    res.status(500).json({ message: "خطا در دریافت پیام‌ها" });
  }
});

// ✅ ایجاد پیام جدید
router.post("/", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    const contact = await Contact.create({
      name,
      email,
      message,
      isApproved: false,
      isRead: false
    });

    console.log("✅ Contact created:", contact._id);

    res.status(201).json(contact);
  } catch (error) {
    console.error("❌ Error creating contact:", error);
    res.status(500).json({ message: "خطا در ارسال پیام" });
  }
});

export default router;

import Contact from "../../models/contact.js";

// ✅ لیست پیام‌ها
export const getAdminContacts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const contacts = await Contact.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Contact.countDocuments();

    res.json({
      data: contacts,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    console.error("❌ Error fetching contacts:", error);
    res.status(500).json({ message: "خطا در دریافت پیام‌ها" });
  }
};

// ✅ علامت‌گذاری به عنوان خوانده شده
export const markContactAsRead = async (req, res) => {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );

    if (!contact) {
      return res.status(404).json({ message: "پیام یافت نشد" });
    }

    res.json(contact);
  } catch (error) {
    console.error("❌ Error marking as read:", error);
    res.status(500).json({ message: "خطا در به‌روزرسانی پیام" });
  }
};

// ✅ تایید پیام (برای نمایش در Testimonials)
export const approveContact = async (req, res) => {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { isApproved: true, isRead: true },
      { new: true }
    );

    if (!contact) {
      return res.status(404).json({ message: "پیام یافت نشد" });
    }

    res.json(contact);
  } catch (error) {
    console.error("❌ Error approving contact:", error);
    res.status(500).json({ message: "خطا در تایید پیام" });
  }
};

// ✅ حذف پیام
export const deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);

    if (!contact) {
      return res.status(404).json({ message: "پیام یافت نشد" });
    }

    res.json({ message: "پیام با موفقیت حذف شد" });
  } catch (error) {
    console.error("❌ Error deleting contact:", error);
    res.status(500).json({ message: "خطا در حذف پیام" });
  }
};

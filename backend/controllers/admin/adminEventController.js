import Event from "../../models/Event.js";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ تابع کمکی برای ذخیره Base64
const saveBase64Image = (base64String, folder = "events") => {
  try {
    if (!base64String || !base64String.startsWith("data:image")) {
      return null;
    }

    const matches = base64String.match(/^data:image\/([a-zA-Z0-9]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      throw new Error("فرمت Base64 نامعتبر است");
    }

    const imageExtension = matches[1];
    const imageData = matches[2];
    const buffer = Buffer.from(imageData, "base64");

    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${imageExtension}`;
    const uploadDir = path.join(__dirname, "../../public/uploads", folder);
    
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, fileName);
    fs.writeFileSync(filePath, buffer);

    return `/uploads/${folder}/${fileName}`;
  } catch (error) {
    console.error("❌ Error saving Base64 image:", error);
    return null;
  }
};

// Get all events for admin
export const getAdminEvents = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, active } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
      ];
    }

    if (active !== undefined) {
      query.isActive = active === "true";
    }

    const events = await Event.find(query)
      .sort({ date: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Event.countDocuments(query);

    res.json({
      events,
      totalPages: Math.ceil(total / limit),
      currentPage: +page,
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Create event با پشتیبانی از Base64
export const createAdminEvent = async (req, res) => {
  try {
    const eventData = { ...req.body };

    // اگر تصویر Base64 باشه، تبدیلش به فایل کن
    if (eventData.image && eventData.image.startsWith("data:image")) {
      const savedImagePath = saveBase64Image(eventData.image, "events");
      if (savedImagePath) {
        eventData.image = savedImagePath;
      } else {
        delete eventData.image;
      }
    }

    const event = new Event({
      ...eventData,
      organizer: req.user.id,
    });
    
    await event.save();
    res.status(201).json(event);
  } catch (error) {
    console.error("❌ Error creating event:", error);
    res.status(400).json({ message: error.message });
  }
};

// ✅ Update event با پشتیبانی از Base64
export const updateAdminEvent = async (req, res) => {
  try {
    const eventData = { ...req.body };

    // اگر تصویر Base64 باشه، تبدیلش به فایل کن
    if (eventData.image && eventData.image.startsWith("data:image")) {
      const savedImagePath = saveBase64Image(eventData.image, "events");
      if (savedImagePath) {
        // حذف تصویر قدیمی (اختیاری)
        const oldEvent = await Event.findById(req.params.id);
        if (oldEvent?.image && !oldEvent.image.startsWith("http")) {
          const oldImagePath = path.join(__dirname, "../../public", oldEvent.image);
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
          }
        }
        eventData.image = savedImagePath;
      }
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      eventData,
      { new: true, runValidators: true }
    );
    
    if (!event) {
      return res.status(404).json({ message: "رویداد یافت نشد" });
    }
    
    res.json(event);
  } catch (error) {
    console.error("❌ Error updating event:", error);
    res.status(400).json({ message: error.message });
  }
};

// Delete event
export const deleteAdminEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    
    if (!event) {
      return res.status(404).json({ message: "رویداد یافت نشد" });
    }

    // حذف تصویر از سرور (اختیاری)
    if (event.image && !event.image.startsWith("http")) {
      const imagePath = path.join(__dirname, "../../public", event.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    res.json({ message: "رویداد حذف شد" });
  } catch (error) {
    console.error("❌ Error deleting event:", error);
    res.status(500).json({ message: error.message });
  }
};

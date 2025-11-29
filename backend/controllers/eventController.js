// controllers/eventController.js
import Event from "../models/Event.js";

// Get all active events
export const getAllEvents = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, search, sort = "date", all = 'false' } = req.query;
    const query = { isActive: true };

    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
      ];
    }

    const sortObj = {};
    if (sort === "date") sortObj.date = 1;
    else if (sort === "-date") sortObj.date = -1;
    else if (sort === "price") sortObj.price = 1;
    else if (sort === "-price") sortObj.price = -1;

    // ✅ اگه all=true بود، همه رو برگردون
    if (all === 'true') {
      const events = await Event.find(query).sort(sortObj);
      return res.json({
        events,
        total: events.length,
      });
    }

    // ✅ صفحه‌بندی
    const events = await Event.find(query)
      .sort(sortObj)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Event.countDocuments(query);

       // ✅ لاگ هر ایونت قبل از ارسال
    console.log("\n📤 Sending events to frontend:");
    events.forEach((event, i) => {
      console.log(`Event ${i + 1}:`, {
        title: event.title,
        date: event.date,
        dateDisplay: event.dateDisplay,
        dateType: typeof event.date,
        rawDate: event.date,
        capacity: event.capacity,
        registeredCount: event.registeredCount,
      });
    });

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

// Get event by ID
export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "رویداد یافت نشد" });
    if (!event.isActive) return res.status(403).json({ message: "رویداد غیرفعال است" });

    // ✅ فیکس: registeredCount محاسبه و اضافه (virtual)
    event.registeredCount = event.registeredUsers.length;  // ✅ real count

    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Upcoming events
export const getUpcomingEvents = async (req, res) => {
  try {
    const events = await Event.find({
      isActive: true,
      date: { $gte: new Date() },
    })
      .sort({ date: 1 })
      .limit(6);
    res.json({ events });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Register for event
export const registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "رویداد یافت نشد" });

    // ✅ فیکس: single buy per account
    if (event.registeredUsers.includes(req.user.id))
      return res.status(400).json({ message: "شما قبلاً ثبت‌نام کرده‌اید" });

    // ✅ فیکس: capacity چک (از model method)
    if (!event.hasAvailableCapacity(1))
      return res.status(400).json({ message: "ظرفیت تکمیل شده است" });

    event.registeredUsers.push(req.user.id);
    await event.incrementRegistered(1);  // ✅ update count

    res.json({ message: "ثبت‌نام با موفقیت انجام شد" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Cancel registration
export const cancelEventRegistration = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "رویداد یافت نشد" });

    // ✅ چک اگر ثبت‌نام کرده
    const userIndex = event.registeredUsers.findIndex(id => id.toString() === req.user.id);
    if (userIndex === -1) return res.status(400).json({ message: "شما ثبت‌نام نکرده‌اید" });

    event.registeredUsers.splice(userIndex, 1);
    await event.decrementRegistered(1);  // ✅ update count

    res.json({ message: "ثبت‌نام لغو شد" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
import Subliminal from "../models/Subliminal.js";

// Get all subliminals (public)
export const getAllSubliminals = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, search, all = 'false' } = req.query;
    const query = { isActive: true };

    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }

    // ✅ همه رو برگردون
    if (all === 'true') {
      const subliminals = await Subliminal.find(query).sort({ order: 1, createdAt: -1 });
      return res.json({
        subliminals,
        total: subliminals.length,
      });
    }

    // ✅ صفحه‌بندی
    const subliminals = await Subliminal.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ order: 1, createdAt: -1 });

    const total = await Subliminal.countDocuments(query);

    res.json({
      subliminals,
      totalPages: Math.ceil(total / limit),
      currentPage: +page,
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Get by ID
export const getSubliminalById = async (req, res) => {
  try {
    const subliminal = await Subliminal.findById(req.params.id);
    if (!subliminal) return res.status(404).json({ message: "سابلیمینال یافت نشد" });
    res.json(subliminal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Register (خرید)
export const registerForSubliminal = async (req, res) => {
  try {
    const subliminal = await Subliminal.findById(req.params.id);
    if (!subliminal) return res.status(404).json({ message: "سابلیمینال یافت نشد" });

    if (subliminal.registeredUsers.includes(req.user.id))
      return res.status(400).json({ message: "شما قبلاً این سابلیمینال را تهیه کرده‌اید" });

    subliminal.registeredUsers.push(req.user.id);
    await subliminal.save();

    res.json({ message: "خرید شما با موفقیت انجام شد" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Cancel registration
export const cancelSubliminalRegistration = async (req, res) => {
  try {
    const subliminal = await Subliminal.findById(req.params.id);
    if (!subliminal) return res.status(404).json({ message: "سابلیمینال یافت نشد" });

    subliminal.registeredUsers = subliminal.registeredUsers.filter(
      (id) => id.toString() !== req.user.id
    );
    await subliminal.save();

    res.json({ message: "خرید شما لغو شد" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Featured
export const getFeaturedSubliminals = async (req, res) => {
  try {
    const subliminals = await Subliminal.find({ isActive: true, isFeatured: true })
      .limit(6)
      .sort({ order: 1, createdAt: -1 });  // ✅ اینجا هم اضافه کن (اختیاری)
    res.json({ subliminals });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

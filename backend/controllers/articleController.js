import Article from "../models/Article.js";

// Get all published articles
export const getAllArticles = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, search, all = 'false' } = req.query;
    const query = { isPublished: true };

    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }

    // ✅ اگه all=true بود، همه رو برگردون
    if (all === 'true') {
      const articles = await Article.find(query).sort({ createdAt: -1 });
      return res.json({
        articles,
        total: articles.length,
      });
    }

    // ✅ صفحه‌بندی
    const articles = await Article.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Article.countDocuments(query);

    res.json({
      articles,
      totalPages: Math.ceil(total / limit),
      currentPage: +page,
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get article by ID + increase view
export const getArticleById = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ message: "مقاله یافت نشد" });

    // فقط اگر منتشر شده باشه
    if (!article.isPublished) {
      return res.status(403).json({ message: "مقاله منتشر نشده است" });
    }

    article.views += 1;
    await article.save();

    res.json(article);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Featured articles
export const getFeaturedArticles = async (req, res) => {
  try {
    const articles = await Article.find({ isPublished: true, isFeatured: true })
      .sort({ views: -1, likes: -1 })
      .limit(6);
    res.json({ articles });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Recent articles
export const getRecentArticles = async (req, res) => {
  try {
    const articles = await Article.find({ isPublished: true })
      .sort({ createdAt: -1 })
      .limit(5);
    res.json({ articles });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
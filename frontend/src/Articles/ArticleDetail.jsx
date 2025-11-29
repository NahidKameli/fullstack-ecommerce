import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../utils/api";
import DOMPurify from 'dompurify';

function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

  // ✅ SEO داینامیک (بعد از بارگذاری مقاله)
  useEffect(() => {
    if (!article) return;

    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://angelhappiness.com';
    const articleUrl = `${baseUrl}/article/${id}`;

    // ✅ Title
    document.title = `${article.title} - Angelhappiness`;

    // ✅ Meta Description (خلاصه محتوا یا summary)
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    // استفاده از summary یا ۱۶۰ کاراکتر اول محتوا
    const description = article.summary || 
      (article.content ? article.content.replace(/<[^>]*>/g, '').slice(0, 160) : 
      'مقاله آموزشی در آنجل هپینس');
    metaDesc.content = description;

    // ✅ Meta Keywords
    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content = `${article.title}, مقاله, آنجل هپینس, آموزش, رشد فردی`;

    // ✅ Open Graph
    const ogTags = [
      { property: 'og:type', content: 'article' },
      { property: 'og:title', content: article.title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: articleUrl },
      { property: 'og:image', content: getImageUrl(article.image) },
      { property: 'article:published_time', content: article.createdAt }
    ];

    ogTags.forEach(({ property, content }) => {
      let tag = document.querySelector(`meta[property="${property}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('property', property);
        document.head.appendChild(tag);
      }
      tag.content = content;
    });

    // ✅ Twitter Card
    const twitterTags = [
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: article.title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: getImageUrl(article.image) }
    ];

    twitterTags.forEach(({ name, content }) => {
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.name = name;
        document.head.appendChild(tag);
      }
      tag.content = content;
    });

    // ✅ Canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = articleUrl;

    // ✅ Cleanup
    return () => {
      document.title = 'Angelhappiness | آنجل هپینس';
      if (metaDesc) metaDesc.content = 'آنجل هپینس - پلتفرم آموزش و معنویت';
    };
  }, [article, id]);

  // ✅ Fetch مقاله
  useEffect(() => {
    let isMounted = true;

    const fetchArticle = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await api.get(`/articles/${id}`);
        console.log("✅ Article loaded:", response.data);

        if (isMounted) {
          setArticle(response.data);
        }
      } catch (error) {
        console.error("❌ Error loading article:", error);
        
        if (isMounted) {
          setError(
            error.response?.data?.message || 
            error.message || 
            "خطا در بارگذاری مقاله"
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchArticle();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const getImageUrl = (imagePath) => {
    if (!imagePath) {
      return "https://via.placeholder.com/1200x600?text=No+Cover+Image";
    }

    if (imagePath.startsWith("http")) {
      return imagePath;
    }

    const cleanPath = imagePath.replace(/^\/+/, "");
    return `${API_BASE_URL}/${cleanPath}`;
  };

  const fixContentImages = (htmlContent) => {
    if (!htmlContent) return "";

    let safeContent = DOMPurify.sanitize(htmlContent, {
      ALLOWED_TAGS: [
        'p', 'br', 'strong', 'em', 'u', 's', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'a', 'img', 'span', 'div'
      ],
      ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'style', 'target'],
      ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|data):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i
    });

    return safeContent.replace(
      /<img\s+([^>]*?)\s*src=["']([^"']+)["']([^>]*?)>/gi,
      (match, before, src, after) => {
        if (src.startsWith("http") || src.startsWith("data:")) {
          return match;
        }

        const cleanPath = src.replace(/^\/+/, "");
        const fullUrl = `${API_BASE_URL}/${cleanPath}`;
        return `<img ${before} src="${fullUrl}" ${after}>`;
      }
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-2xl text-gray-600">در حال بارگذاری مقاله...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center bg-white p-8 rounded-2xl shadow-xl max-w-md">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-red-600 mb-4">خطا در بارگذاری</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate("/articlePage")}
            className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-full font-bold hover:shadow-xl transition-all"
          >
            بازگشت به مقالات
          </button>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center bg-white p-8 rounded-2xl shadow-xl max-w-md">
          <div className="text-6xl mb-4">🔍</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">مقاله یافت نشد</h2>
          <p className="text-gray-600 mb-6">مقاله مورد نظر حذف شده یا وجود ندارد.</p>
          <button
            onClick={() => navigate("/articlePage")}
            className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-full font-bold hover:shadow-xl transition-all"
          >
            بازگشت به مقالات
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-6xl mb-6">
        <button
          onClick={() => navigate("/articlePage")}
          className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-full font-bold hover:shadow-xl transition-all duration-300 hover:scale-105"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          بازگشت به مقالات
        </button>
      </div>

      <article className="container mx-auto px-4 max-w-6xl">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden mb-12">
          <div className="relative h-96 bg-gray-200">
            <img
              src={getImageUrl(article.image)}
              alt={article.title}
              className="w-full h-full object-cover"
              loading="lazy"
              onError={(e) => {
                e.target.src = "https://via.placeholder.com/1200x600?text=Error+Loading+Cover";
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
              <h1 className="text-4xl md:text-5xl font-extrabold mb-4 drop-shadow-2xl">
                {article.title}
              </h1>
              <div className="flex items-center gap-4 text-lg">
                <span className="flex items-center gap-2 text-xl md:text-2xl">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" />
                  </svg>
                  {new Date(article.createdAt).toLocaleDateString("fa-IR")}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          <div
            className="article-prose prose-lg max-w-none"
            dangerouslySetInnerHTML={{ __html: fixContentImages(article.content) }}
          />
        </div>
      </article>
    </div>
  );
}

export default ArticleDetail;

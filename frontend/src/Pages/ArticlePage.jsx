import { useEffect } from "react";
import ArticleFeatured from "../Articles/ArticleFeatured";
import ArticleRecent from "../Articles/ArticleRecent";
import NumbersSection from "../Articles/NumbersSection";

function ArticlePage() {

  // ✅ SEO با API داخلی React
  useEffect(() => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://angelhappiiness.com';

    // ✅ Title
    document.title = "مقالات - Angelhappiiness";

    // ✅ Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = 'مقالات تخصصی روانشناسی، معنویت، خودشناسی و رشد فردی. آموزش‌های کاربردی برای زندگی بهتر';

    // ✅ Meta Keywords
    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content = 'مقالات, روانشناسی, معنویت, خودشناسی, رشد فردی, آنجل هپینس';

    // ✅ Open Graph
    const ogTags = [
      { property: 'og:title', content: 'مقالات - Angelhappiiness' },
      { property: 'og:description', content: 'مقالات تخصصی روانشناسی، معنویت، خودشناسی و رشد فردی' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: `${baseUrl}/articlePage` },
      { property: 'og:image', content: `${baseUrl}/assets/articles-default.jpg` }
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
      { name: 'twitter:title', content: 'مقالات معنوی و روانشناسی - Angelhappiiness' },
      { name: 'twitter:description', content: 'مقالات تخصصی روانشناسی، معنویت و رشد فردی' },
      { name: 'twitter:image', content: `${baseUrl}/assets/articles-default.jpg` }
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
    canonical.href = `${baseUrl}/articlePage`;

    // ✅ Cleanup
    return () => {
      document.title = 'Angelhappiiness | آنجل هپینس';
      if (metaDesc) metaDesc.content = 'آنجل هپینس - پلتفرم آموزش و معنویت';
      if (canonical) canonical.href = baseUrl;
    };
  }, []);

  return (
    <div className="text-gray-800">
      {/* <ArticleFeatured /> */}
      <ArticleRecent />
      <NumbersSection />
    </div>
  );
}

export default ArticlePage;

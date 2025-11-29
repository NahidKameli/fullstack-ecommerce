import React, { useState, useEffect } from 'react';
import MayaSection from '../About/MayaSection';
import VisionSection from '../About/VisionSection';
import JourneySection from '../About/JourneySection';

function AboutPage() {
  const [loading, setLoading] = useState(true);

  // ✅ SEO با API داخلی React
  useEffect(() => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://angelhappiiness.com';

    // ✅ Title
    document.title = "درباره ما - Angelhappiiness";

    // ✅ Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = 'آشنایی با آنجل هپینس، مایا و داستان سفر معنوی ما. چشم‌انداز و ماموریت ما در کمک به رشد معنوی و آگاهی شما';

    // ✅ Meta Keywords
    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content = 'درباره ما, مایا, چشم‌انداز, ماموریت, معنویت, آنجل هپینس';

    // ✅ Open Graph
    const ogTags = [
      { property: 'og:title', content: 'درباره ما - Angelhappiiness' },
      { property: 'og:description', content: 'آشنایی با آنجل هپینس، مایا و داستان سفر معنوی ما' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: `${baseUrl}/aboutPage` },
      { property: 'og:image', content: `${baseUrl}/assets/about-default.jpg` }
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
      { name: 'twitter:title', content: 'درباره ما - Angelhappiiness' },
      { name: 'twitter:description', content: 'آشنایی با آنجل هپینس و داستان سفر معنوی ما' },
      { name: 'twitter:image', content: `${baseUrl}/assets/about-default.jpg` }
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
    canonical.href = `${baseUrl}/aboutPage`;

    // ✅ Cleanup
    return () => {
      document.title = 'Angelhappiiness | آنجل هپینس';
      if (metaDesc) metaDesc.content = 'آنجل هپینس - پلتفرم آموزش و معنویت';
      if (canonical) canonical.href = baseUrl;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] gap-6">
        <div className="relative">
          <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200"></div>
          <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-blue-600 absolute top-0"></div>
        </div>
        <p className="text-gray-600 text-2xl font-medium">در حال بارگذاری...</p>
      </div>
    );
  }

  return (
    <div className="text-gray-800">
      <MayaSection />
      <VisionSection />
      <JourneySection />
    </div>
  );
}

export default AboutPage;

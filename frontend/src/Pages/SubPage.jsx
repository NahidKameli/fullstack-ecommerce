import React, { useState, useEffect } from 'react';
import Sub from '../Subliminal/Sub';
import SubModal from '../modal/SubModal';

function SubPage({ shopCount, setShopCount, setItemCounts, itemCounts }) {
  const [subModal, setSubModal] = useState({ isOpen: false, content: null });

  // ✅ SEO با API داخلی React
  useEffect(() => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://angelhappiiness.com';

    // ✅ Title
    document.title = "سابلیمینال‌ها - Angelhappiiness";

    // ✅ Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = 'سابلیمینال‌های معنوی و تقویت ذهن آگاه. موسیقی درمانی و افرمیشن‌های قدرتمند';

    // ✅ Meta Keywords
    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content = 'سابلیمینال, افرمیشن, موسیقی درمانی, معنویت, ذهن آگاه, آنجل هپینس';

    // ✅ Open Graph
    const ogTags = [
      { property: 'og:title', content: 'سابلیمینال‌های معنوی - Angelhappiiness' },
      { property: 'og:description', content: 'دانلود سابلیمینال‌های معنوی و تقویت ذهن آگاه. موسیقی درمانی و افرمیشن‌های قدرتمند' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: `${baseUrl}/subPage` },
      { property: 'og:image', content: `${baseUrl}/assets/subliminal-default.jpg` }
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
      { name: 'twitter:title', content: 'سابلیمینال‌های معنوی - Angelhappiiness' },
      { name: 'twitter:description', content: 'سابلیمینال‌های معنوی و تقویت ذهن آگاه' },
      { name: 'twitter:image', content: `${baseUrl}/assets/subliminal-default.jpg` }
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
    canonical.href = `${baseUrl}/subPage`;

    // ✅ Cleanup
    return () => {
      document.title = 'Angelhappiiness | آنجل هپینس';
      if (metaDesc) metaDesc.content = 'آنجل هپینس - پلتفرم آموزش و معنویت';
      if (canonical) canonical.href = baseUrl;
    };
  }, []);

  return (
    <main> 
      <Sub 
        shopCount={shopCount}
        setShopCount={setShopCount}
        itemCounts={itemCounts}
        setItemCounts={setItemCounts}
        setModalData={setSubModal}
      />
      {subModal.isOpen && <SubModal modalData={subModal} setModalData={setSubModal} />}
    </main>
  );
}

export default SubPage;

import { useState, useEffect } from "react";
import EventsGrid from "../Events/EventsGrid";
import EventModal from "../modal/EventModal";
import { useAuth } from "../hooks/useAuth";
import { usePendingPurchase } from "../hooks/usePendingPurchase";

function EventsPage({ shopCount, setShopCount, itemCounts, setItemCounts }) {
  const [eventModal, setEventModal] = useState({ isOpen: false, content: null });
  const { isAuthenticated } = useAuth();

  usePendingPurchase({ isAuthenticated, setShopCount, setItemCounts });

  // ✅ SEO با API داخلی React
  useEffect(() => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://angelhappiiness.com';

    // ✅ Title
    document.title = "دورهمی‌های مایا - Angelhappiiness";

    // ✅ Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = 'دورهمی‌های ماما مایا - سفری به اعماق خود و جهان هستی. ثبت‌نام در رویدادها و دورهمی‌های معنوی';

    // ✅ Meta Keywords
    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.name = 'keywords';
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.content = 'دورهمی, رویداد, ماما مایا, معنویت, خودشناسی, آنجل هپینس';

    // ✅ Open Graph
    const ogTags = [
      { property: 'og:title', content: 'دورهمی‌های ماما مایا - Angelhappiiness' },
      { property: 'og:description', content: 'سفری به اعماق خود و جهان هستی. ثبت‌نام در رویدادها و دورهمی‌های معنوی' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: `${baseUrl}/eventsPage` },
      { property: 'og:image', content: `${baseUrl}/assets/photo_2025-11-07_11-21-27.jpg` }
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
      { name: 'twitter:title', content: 'دورهمی‌های ماما مایا - Angelhappiiness' },
      { name: 'twitter:description', content: 'سفری به اعماق خود و جهان هستی' },
      { name: 'twitter:image', content: `${baseUrl}/assets/photo_2025-11-07_11-21-27.jpg` }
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
    canonical.href = `${baseUrl}/eventsPage`;

    // ✅ Cleanup
    return () => {
      document.title = 'Angelhappiiness | آنجل هپینس';
      if (metaDesc) metaDesc.content = 'آنجل هپینس - پلتفرم آموزش و معنویت';
      if (canonical) canonical.href = baseUrl;
    };
  }, []);

  return (
    <main className="min-h-screen">
      {/* Hero با عکس دورهمی */}
      <div className="relative w-full md:w-[95%] m-auto h-[75vh] overflow-hidden rounded-3xl shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/15 to-black/20 z-10"></div>
        
        <img
          src="/assets/photo_2025-11-07_11-21-27.jpg" 
          alt="دورهمی‌های ماما مایا"
          className="w-full h-full object-cover object-center"
          loading="lazy"
        />
        
        <div className="absolute inset-0 flex items-center justify-center z-20 px-4">
          <div className="text-center w-full max-w-3xl">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-bold text-white mb-2 md:mb-4 drop-shadow-2xl leading-tight">
              دورهمی‌های ماما مایا
            </h1>
            <p className="text-sm sm:text-base md:text-xl lg:text-2xl text-white/95 font-light drop-shadow-lg">
              سفری به اعماق خود و جهان هستی
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-12">
        <EventsGrid
          setEventModal={setEventModal}
          shopCount={shopCount}
          setShopCount={setShopCount}
          itemCounts={itemCounts}
          setItemCounts={setItemCounts}
          isAuthenticated={isAuthenticated}
        />
      </div>

      {eventModal.isOpen && (
        <EventModal modalData={eventModal} setModalData={setEventModal} />
      )}
    </main>
  );
}

export default EventsPage;

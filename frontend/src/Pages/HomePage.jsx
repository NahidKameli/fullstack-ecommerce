import { useState, useEffect } from 'react'
import Hero from '../Home/Hero'
import Courses from '../Home/Courses'
import Events from '../Home/Events'
import Testimonials from '../Home/Testimonials'

function HomePage({ shopCount, setShopCount, itemCounts, setItemCounts }) {
    const [shoppingCard, setShoppingCard] = useState([]);

    // ✅ SEO با API داخلی React
    useEffect(() => {
        const baseUrl = import.meta.env.VITE_API_BASE_URL || 'https://angelhappiiness.com';

        // ✅ Title
        document.title = "Angelhappiiness | آنجل هپینس ";

        // ✅ Meta Description
        let metaDesc = document.querySelector('meta[name="description"]');
        if (!metaDesc) {
            metaDesc = document.createElement('meta');
            metaDesc.name = 'description';
            document.head.appendChild(metaDesc);
        }
        metaDesc.content = 'بهترین دوره‌های آموزشی، دورهمی‌ها و سابلیمینال‌های رشد فردی و حرفه‌ای در آنجل هپینس';

        // ✅ Meta Keywords
        let metaKeywords = document.querySelector('meta[name="keywords"]');
        if (!metaKeywords) {
            metaKeywords = document.createElement('meta');
            metaKeywords.name = 'keywords';
            document.head.appendChild(metaKeywords);
        }
        metaKeywords.content = 'دوره آموزشی, رویداد, سابلیمینال, توسعه فردی, رشد شخصی, آنجل هپینس';

        // ✅ Open Graph
        const ogTags = [
            { property: 'og:type', content: 'website' },
            { property: 'og:title', content: 'Angelhappiiness | آنجل هپینس - صفحه اصلی' },
            { property: 'og:description', content: 'بهترین دوره‌های آموزش فردی، دورهمی‌ها و سابلیمینال‌ها' },
            { property: 'og:url', content: baseUrl },
            { property: 'og:image', content: `${baseUrl}/assets/logo.jpg` }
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
            { name: 'twitter:title', content: 'Angelhappiiness - Home' },
            { name: 'twitter:description', content: 'Best personal development courses, events and subliminals' },
            { name: 'twitter:image', content: `${baseUrl}/assets/logo.jpg` }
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
        canonical.href = baseUrl;

        // ✅ Cleanup
        return () => {
            document.title = 'Angelhappiiness | آنجل هپینس';
            if (metaDesc) metaDesc.content = 'آنجل هپینس - پلتفرم آموزش و معنویت';
        };
    }, []);

    return (
        <div>
            <Hero />
            <Courses
                itemCounts={itemCounts}
                setItemCounts={setItemCounts}
                shopCount={shopCount}
                setShopCount={setShopCount}
                shoppingCard={shoppingCard}
                setShoppingCard={setShoppingCard}
            />
            <Events
                shopCount={shopCount}
                setShopCount={setShopCount}
                shoppingCard={shoppingCard}
                setShoppingCard={setShoppingCard}
            />
            <Testimonials />
        </div>
    )
}

export default HomePage

import { useShopHandler } from "../hooks/useShopHandler.js";

function SubCard({ sub, shopCount, setShopCount, itemCounts, setItemCounts, isAuthenticated, setModalData }) {
  const { inCart, shopHandler, alreadyPurchased  } = useShopHandler({
    id: sub._id,
    title: sub.title,
    description: sub.description,
    summary: sub.summary,
    price: sub.price,
    oldPrice: sub.oldPrice,
    discount: sub.discount,
    image: sub.image,
    type: "subliminal",
    shopCount,
    setShopCount,
    itemCounts,
    setItemCounts,
    isAuthenticated,
  });

  const formatPrice = (price) => price?.toLocaleString("fa-IR") || "0";

  const openDetails = () => {
    setModalData({ isOpen: true, content: sub });
  };

  // ✅ استفاده از VITE_API_BASE_URL برای تصاویر (بدون /api)
  const getImageUrl = (imagePath) => {
    console.log('🖼️ Subliminal Card Image Path:', imagePath);

    if (!imagePath) {
      console.log('⚠️ No image, using placeholder');
      return '/assets/default-subliminal.jpg';
    }

    if (imagePath.startsWith('data:image')) {
      console.log('✅ Base64 image');
      return imagePath;
    }

    if (imagePath.startsWith('http')) {
      console.log('✅ Full URL');
      return imagePath;
    }

    // ✅ استفاده از VITE_API_BASE_URL (نه VITE_API_URL)
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
    const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
    const finalUrl = `${baseUrl}${cleanPath}`;

    console.log('🔗 Subliminal Card Final URL:', finalUrl);

    return finalUrl;
  };

  return (
    <div className="group bg-white border-2 border-gray-100 rounded-2xl shadow-sm overflow-hidden h-full flex flex-col hover:shadow-2xl hover:border-blue-200 transition-all duration-500 hover:-translate-y-2">
      {/* تصویر با افکت */}
      <div className="relative overflow-hidden">
        <img
          src={getImageUrl(sub.image)}
          alt={sub.title || 'Subliminal Image'}
          className="w-full h-56 md:h-64 object-cover object-[center_30%] transition-transform duration-700 group-hover:scale-110"
          onError={(e) => {
            console.error('❌ Failed to load subliminal card image:', e.target.src);
            e.target.src = '/assets/default-subliminal.jpg';
          }}
        />

        {/* اورلی گرادینت */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

        {/* بج تخفیف */}
        {sub.discount && (
          <div className="absolute top-3 right-3">
            <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-bold px-3 py-1 rounded-full shadow-lg animate-pulse">
              🔥 تخفیف ویژه
            </div>
          </div>
        )}
      </div>

      {/* محتوا */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-2xl md:text-3xl mb-3 text-gray-800 group-hover:text-blue-600 transition-colors duration-300">
          {sub.title}
        </h3>

        <p className="text-gray-600 text-xl md:text-2xl mb-4 flex-1 leading-relaxed line-clamp-2">
          {sub.summary || sub.description}
        </p>

        {/* قیمت */}
        <div className="mb-4">
          {sub.oldPrice && (
            <span className="line-through text-gray-600 text-xl block mb-1">
              {formatPrice(sub.oldPrice)} تومان
            </span>
          )}
          <div className="flex items-baseline gap-2">
            <p className="text-blue-700 font-bold text-3xl md:text-4xl">
              {formatPrice(sub.price)}
            </p>
            <span className="text-gray-600 text-2xl">تومان</span>
          </div>
        </div>

        {/* دکمه‌ها */}
        <div className="flex gap-3 mt-auto">
          <button
            onClick={openDetails}
            className="flex-1 px-4 py-3 cursor-pointer border-2 border-gray-300 rounded-xl text-xl md:text-2xl font-medium hover:bg-gray-50 hover:border-gray-400 transition-all duration-300"
          >
            جزئیات
          </button>

          <button
            onClick={shopHandler}
            className={`flex-1 px-2 py-1 cursor-pointer rounded-xl text-xl md:text-2xl font-medium text-white transition-all duration-300 transform hover:scale-105 ${inCart
                ? "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-lg shadow-red-200"
                : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-200"
              }`}
          >
            {inCart ? "حذف از سبد" : "خرید"}
          </button>
        </div>
        {/* 🔻 پیام نمایش خرید قبلی */}
        {alreadyPurchased && (
          <p className="text-red-600 text-lg md:text-xl mt-2 text-center font-medium animate-fadeIn">
            شما قبلاً این محصول را خریداری کرده‌اید.
          </p>
        )}
      </div>
    </div>
  );
}

export default SubCard;

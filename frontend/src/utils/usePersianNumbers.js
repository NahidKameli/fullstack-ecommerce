// frontend/src/utils/usePersianNumbers.js
import { useEffect } from "react";

function usePersianNumbers() {
  useEffect(() => {
    const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

    // 🔒 اعداد استثنا که باید همیشه لاتین بمونن
    const latinExceptions = ["313", "963"];

    const replaceDigits = (node) => {
      if (node.nodeType === 3) {
        // Node.TEXT_NODE
        let text = node.nodeValue;

        // ✅ Map برای نگهداری placeholder ها
        const placeholderMap = new Map();
        
        latinExceptions.forEach((num, index) => {
          // ✅ فقط عدد کامل
          const regex = new RegExp(`\\b${num}\\b`, "g");
          
          // ✅ placeholder کاملاً حروفی (بدون عدد)
          const placeholder = `__LATINNUMBER${index === 0 ? 'FIRST' : 'SECOND'}__`;
          
          if (regex.test(text)) {
            placeholderMap.set(placeholder, num);
            text = text.replace(regex, placeholder);
          }
        });

        // ✅ حالا بقیه اعداد رو فارسی کن
        text = text.replace(/\d/g, (d) => persianDigits[d]);

        // ✅ حالا placeholder ها رو برگردون به لاتین
        placeholderMap.forEach((latinNum, placeholder) => {
          text = text.replaceAll(placeholder, latinNum);
        });

        node.nodeValue = text;
      } else {
        node.childNodes.forEach(replaceDigits);
      }
    };

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach(replaceDigits);
      });
    });

    // اجرای اولیه
    replaceDigits(document.body);

    // نظارت روی تغییرات DOM
    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, []);
}

export { usePersianNumbers };

import { useEffect, useRef } from 'react';

export const usePendingPurchase = ({ 
  isAuthenticated, 
  setShopCount, 
  setItemCounts 
}) => {
  const processed = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || processed.current) return;

    const pendingItem = localStorage.getItem("pendingPurchase");
    if (!pendingItem) return;

    try {
      const item = JSON.parse(pendingItem);
      
      if (!item?.id || !item?.title || !item?.price) {
        localStorage.removeItem("pendingPurchase");
        return;
      }

      setShopCount((prev) => {
        const exists = prev.find(x => x.id === item.id);
        
        if (exists) {
          setItemCounts((counts) => ({
            ...counts,
            [item.id]: (counts[item.id] || 0) + 1
          }));
          return prev;
        }

        setItemCounts((counts) => ({ ...counts, [item.id]: 1 }));
        return [...prev, item];
      });

      localStorage.removeItem("pendingPurchase");
      processed.current = true;

    } catch (error) {
      console.error("❌ Error:", error);
      localStorage.removeItem("pendingPurchase");
    }
  }, [isAuthenticated, setShopCount, setItemCounts]);
};

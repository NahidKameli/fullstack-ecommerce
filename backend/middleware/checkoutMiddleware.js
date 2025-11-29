// میدل‌ویر برای چک احراز هویت قبل از خرید
export const requireAuthForCheckout = (req, res, next) => {
  // اگر کاربر لاگین نکرده باشد
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'برای خرید باید ابتدا وارد حساب کاربری خود شوید',
      requiresAuth: true,
      redirectTo: '/login'
    });
  }

  // اگر کاربر غیرفعال باشد
  if (!req.user.isActive) {
    return res.status(403).json({
      success: false,
      message: 'حساب کاربری شما غیرفعال است',
      requiresAuth: true
    });
  }

  next();
};

// میدل‌ویر برای چک اینکه کاربر قبلاً این آیتم را خریداری نکرده باشد
export const checkDuplicatePurchase = async (req, res, next) => {
  try {
    const { type, itemId } = req.body;
    const userId = req.user.id;

    // چک کردن خریدهای قبلی کاربر
    const user = await User.findById(userId).populate('purchases');
    
    if (user && user.purchases) {
      const existingPurchase = user.purchases.find(purchase => 
        purchase.type === type && 
        purchase.itemId.toString() === itemId.toString()
      );

      if (existingPurchase) {
        return res.status(400).json({
          success: false,
          message: 'شما قبلاً این آیتم را خریداری کرده‌اید',
          alreadyPurchased: true
        });
      }
    }

    next();
  } catch (error) {
    console.error('Check duplicate purchase error:', error);
    res.status(500).json({
      success: false,
      message: 'خطا در بررسی خریدهای قبلی'
    });
  }
};

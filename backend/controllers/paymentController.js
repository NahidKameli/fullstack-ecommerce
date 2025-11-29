import Transaction from "../models/Transaction.js";
import Course from "../models/Course.js";
import Subliminal from "../models/Subliminal.js";
import Event from "../models/Event.js";
import User from "../models/User.js";

// ✅ تنظیمات زرین‌پال
const ZARINPAL_CONFIG = {
  merchantId: process.env.ZARINPAL_MERCHANT_ID,
  sandbox: process.env.ZARINPAL_SANDBOX === "true",
  baseUrl:
    process.env.ZARINPAL_SANDBOX === "true"
      ? "https://sandbox.zarinpal.com/pg/v4/payment"
      : "https://payment.zarinpal.com/pg/v4/payment",
};

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5000";

const ZARINPAL_VERIFY_URL = ZARINPAL_CONFIG.sandbox
  ? "https://sandbox.zarinpal.com/pg/v4/payment/verify.json"
  : "https://payment.zarinpal.com/pg/v4/payment/verify.json";

if (process.env.NODE_ENV === "development") {
  console.log("🔧 Zarinpal Config:", ZARINPAL_CONFIG);
  console.log("🌐 Client URL:", CLIENT_URL);
  console.log("🌐 Backend URL:", BACKEND_URL);
}

// ✅ ایجاد درخواست پرداخت
export const createPayment = async (req, res) => {
  try {
    const { items } = req.body;

    console.log("📦 Received items:", items);

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "سبد خرید خالی است" });
    }

    let totalAmount = 0;
    const itemDetails = [];

    for (const item of items) {
      // ✅ چک خرید تکراری
      const alreadyPurchased = await Transaction.findOne({
        userId: req.user._id,
        "items.itemId": item.id,
        status: "completed",
      });

      if (alreadyPurchased) {
        return res.status(400).json({
          success: false,
          message: `شما قبلاً "${item.title || 'این محصول'}" را خریداری کرده‌اید`,
          duplicateItem: item.id,
        });
      }

      let product;

      // ✅ اصلاح: item.itemType
      if (item.itemType === "course") {
        product = await Course.findById(item.id);
      } else if (item.itemType === "subliminal") {
        product = await Subliminal.findById(item.id);
      } else if (item.itemType === "event") {
        product = await Event.findById(item.id);
      }

      if (!product) {
        return res.status(404).json({
          message: `محصول ${item.itemType} یافت نشد`,
        });
      }

      const price = product.price || 0;
      totalAmount += price * (item.quantity || 1);

      itemDetails.push({
        itemType: item.itemType,  // ✅ itemType
        itemModel: item.itemType.charAt(0).toUpperCase() + item.itemType.slice(1),
        itemId: item.id,
        title: product.title,
        price: price,
        quantity: item.quantity || 1,
        links: product.links || [],
        telegramLink: product.telegramLink || null,
      });
    }

    console.log("💰 Total Amount:", totalAmount);

    const requestData = {
      merchant_id: ZARINPAL_CONFIG.merchantId,
      amount: totalAmount,
      callback_url: `${BACKEND_URL}/api/payment/verify`,
      description: `خرید ${items.length} محصول`,
      metadata: {
        email: req.user.email || "",
        mobile: req.user.mobile ? String(req.user.mobile) : "",
      },
    };

    console.log("📤 Sending to Zarinpal:", requestData);

    const response = await fetch(`${ZARINPAL_CONFIG.baseUrl}/request.json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(requestData),
    });

    const result = await response.json();
    console.log("📡 Zarinpal Response:", result);

    if (result.data?.code !== 100) {
      return res.status(400).json({
        success: false,
        message: result.errors?.message || "خطا در اتصال به درگاه",
        details: result,
      });
    }

    const transaction = await Transaction.create({
      userId: req.user._id,
      amount: totalAmount,
      finalAmount: totalAmount,
      status: "pending",
      authority: result.data.authority,
      description: `خرید ${items.length} محصول`,
      items: itemDetails,
    });

    console.log("✅ Transaction created:", transaction._id);

    const paymentUrl = ZARINPAL_CONFIG.sandbox
      ? `https://sandbox.zarinpal.com/pg/StartPay/${result.data.authority}`
      : `https://www.zarinpal.com/pg/StartPay/${result.data.authority}`;

    res.json({
      success: true,
      authority: result.data.authority,
      url: paymentUrl,
      transactionId: transaction._id,
    });
  } catch (error) {
    console.error("❌ Create payment error:", error);
    res.status(500).json({
      message: "خطا در ایجاد تراکنش",
      error: process.env.NODE_ENV === "development" ? error.message : "خطای سرور",
    });
  }
};

// ✅ تأیید پرداخت
export const verifyPayment = async (req, res) => {
  try {
    const { Authority, Status } = req.query;

    console.log("\n🔵 Verify Payment");
    console.log("📦 Authority:", Authority);
    console.log("📦 Status:", Status);

    const transaction = await Transaction.findOne({
      authority: Authority,
      status: "pending",
    });

    if (!transaction) {
      console.log("❌ Transaction not found");
      return res.redirect(
        `${CLIENT_URL}/payment/callback?status=failed&message=تراکنش یافت نشد`
      );
    }

    if (Status !== "OK") {
      console.log("🚫 Payment cancelled by user");
      transaction.status = "cancelled";
      transaction.description = "کاربر انصراف داد";
      await transaction.save();

      return res.redirect(
        `${CLIENT_URL}/payment/callback?transactionId=${transaction._id}&status=failed`
      );
    }

    const verifyData = {
      merchant_id: ZARINPAL_CONFIG.merchantId,
      amount: transaction.amount,
      authority: Authority,
    };

    console.log("📤 Verifying with ZarinPal:", verifyData);

    const verifyResponse = await fetch(ZARINPAL_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(verifyData),
    });

    const verifyResult = await verifyResponse.json();
    console.log("📥 Verify Response:", verifyResult);

    if (verifyResult.data.code === 100 || verifyResult.data.code === 101) {
      transaction.status = "completed";
      transaction.refId = verifyResult.data.ref_id || Authority;
      transaction.description = "پرداخت موفق";

      const user = await User.findById(transaction.userId);
      if (!user) throw new Error("User not found");

      let hasEventPurchase = false;

      for (let item of transaction.items) {
        let product;
        
        // ✅ اصلاح: item.itemType (نه item.type)
        if (item.itemType === "course") {
          product = await Course.findById(item.itemId);
        } else if (item.itemType === "subliminal") {
          product = await Subliminal.findById(item.itemId);
        } else if (item.itemType === "event") {
          product = await Event.findById(item.itemId);
          hasEventPurchase = true;
        }

        if (product && typeof product.registeredCount === "number") {
          product.registeredCount += item.quantity || 1;
          await product.save();
          console.log(
            `✅ Event capacity updated: ${product.title} - registered: ${product.registeredCount}`
          );
        }

        if (product) {
          item.telegramLink = product.telegramLink;

          // ✅ اصلاح: item.itemType
          if (item.itemType === "event") {
            item.requiresVerification = product.requiresVerification !== false;
          }

          // ✅ اصلاح: item.itemType
          if (
            item.itemType === "course" &&
            !user.purchasedCourses.includes(item.itemId)
          ) {
            user.purchasedCourses.push(item.itemId);
          } else if (
            item.itemType === "subliminal" &&
            !user.purchasedSubliminals.includes(item.itemId)
          ) {
            user.purchasedSubliminals.push(item.itemId);
          } else if (
            item.itemType === "event" &&
            !user.purchasedEvents.includes(item.itemId)
          ) {
            user.purchasedEvents.push(item.itemId);
          }
        }
      }

      if (hasEventPurchase) {
        transaction.verificationMessage = {
          shown: false,
          text: "⚠️ لطفاً برای تکمیل ثبت‌نام در دورهمی، عکس کارت ملی، عکس حال حاضر، نام کامل و شماره تماس خود را به پشتیبانی تلگرام ارسال کنید.",
        };
      }

      await user.save();
      await transaction.save();

      console.log("✅ Transaction completed:", transaction._id);

      return res.redirect(
        `${CLIENT_URL}/payment/callback?transactionId=${transaction._id}&status=success`
      );
    } else {
      console.log("❌ Verification failed:", verifyResult.data);
      transaction.status = "failed";
      transaction.description = `خطای زرین‌پال: ${verifyResult.data.code}`;
      await transaction.save();

      return res.redirect(
        `${CLIENT_URL}/payment/callback?transactionId=${transaction._id}&status=failed`
      );
    }
  } catch (error) {
    console.error("❌ Verify Error:", error);
    return res.redirect(
      `${CLIENT_URL}/payment/callback?status=failed&message=خطای سرور`
    );
  }
};

// ✅ دریافت وضعیت
export const getTransactionStatus = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.transactionId,
      userId: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({ message: "تراکنش یافت نشد" });
    }

    res.json({
      success: true,
      transaction,
    });
  } catch (error) {
    console.error("❌ Status error:", error);
    res.status(500).json({ message: "خطای سرور" });
  }
};

import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { FaCheckCircle, FaReceipt, FaHome, FaCopy, FaCheck } from "react-icons/fa";
import api from "../utils/api";

function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const transactionId = searchParams.get("transactionId");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState({ transaction: false, ref: false });

  useEffect(() => {
    if (!transactionId) {
      setLoading(false);
      return;
    }

    api
      .get(`/transactions/${transactionId}`)
      .then((response) => {
        console.log("✅ Transaction data:", response.data);
        setStatus(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error:", error);
        setStatus({ status: "unknown" });
        setLoading(false);
      });
  }, [transactionId]);

  // ✅ بهبود تابع کپی با Fallback و مدیریت درست State
  const copyToClipboard = (text, field) => {
    // ✅ بررسی پشتیبانی از Clipboard API
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text);
    } else {
      // ✅ Fallback برای مرورگرهای قدیمی
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    
    // ✅ مدیریت درست State
    setCopied(prev => ({ ...prev, [field]: true }));
    setTimeout(() => {
      setCopied(prev => ({ ...prev, [field]: false }));
    }, 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 md:p-12 text-center max-w-2xl w-full">
        
        {/* Success Icon */}
        <div className="mb-6 flex justify-center">
          <div className="bg-green-50 rounded-full p-6">
            <FaCheckCircle className="text-green-700 text-5xl sm:text-6xl" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-green-700 mb-4">
          پرداخت موفق!
        </h1>

        <p className="text-gray-600 text-lg sm:text-xl md:text-2xl mb-8">
          خرید شما با موفقیت انجام شد
        </p>

        {/* Transaction Details */}
        {status && (
          <div className="bg-gray-100 rounded-2xl p-4 sm:p-6 mb-8 text-right">
            <div className="flex items-center gap-2 mb-4 justify-center">
              <FaReceipt className="text-blue-500 text-xl sm:text-2xl" />
              <h3 className="text-xl sm:text-2xl font-bold text-gray-800">جزئیات تراکنش</h3>
            </div>

            <div className="space-y-3 text-base sm:text-lg md:text-xl">
              
              {/* ✅ کد تراکنش با دکمه کپی */}
              {transactionId && (
                <div className="py-2 border-b border-gray-200">
                  <p className="font-bold text-gray-700 mb-2">کد تراکنش:</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-white px-2 py-2 rounded border overflow-x-auto">
                      <code className="text-xs sm:text-sm font-mono whitespace-nowrap block text-left">
                        {transactionId}
                      </code>
                    </div>
                    <button
                      onClick={() => copyToClipboard(transactionId, 'transaction')}
                      className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition flex-shrink-0"
                      title="کپی"
                    >
                      {copied.transaction ? <FaCheck size={16} /> : <FaCopy size={16} />}
                    </button>
                  </div>
                </div>
              )}

              {/* ✅ کد پیگیری با دکمه کپی */}
              {status.refId && (
                <div className="py-2 border-b border-gray-200">
                  <p className="font-bold text-gray-700 mb-2">کد پیگیری:</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-white px-2 py-2 rounded border overflow-x-auto">
                      <code className="text-xs sm:text-sm font-mono whitespace-nowrap block text-left">
                        {status.refId}
                      </code>
                    </div>
                    <button
                      onClick={() => copyToClipboard(status.refId, 'ref')}
                      className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition flex-shrink-0"
                      title="کپی"
                    >
                      {copied.ref ? <FaCheck size={16} /> : <FaCopy size={16} />}
                    </button>
                  </div>
                </div>
              )}

              {/* مبلغ */}
              {status.amount && (
                <div className="flex justify-between items-center py-2 border-b border-gray-200">
                  <span className="font-bold text-gray-700">مبلغ پرداختی:</span>
                  <span className="text-green-700 font-bold text-xl md:text-2xl">
                    {status.amount.toLocaleString("fa-IR")} تومان
                  </span>
                </div>
              )}

              {/* وضعیت */}
              <div className="flex justify-between items-center py-2">
                <span className="font-bold text-gray-700">وضعیت:</span>
                <span className="bg-green-100 text-green-700 px-3 sm:px-4 py-1 rounded-full font-bold text-lg md:text-xl">
                  موفق ✓
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Success Message */}
        <div className="bg-blue-50 border-r-4 border-blue-600 p-3 sm:p-4 rounded-lg mb-8 text-right">
          <p className="text-blue-800 text-lg sm:text-xl md:text-xl">
            دوره‌های خریداری شده به پنل کاربری شما اضافه شد
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
          <Link
            to="/userPanel"
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg md:text-xl transition-all transform hover:scale-105 shadow-lg"
          >
            <FaHome className="text-lg sm:text-xl" />
            رفتن به پنل کاربری
          </Link>

          <Link
            to="/coursePage"
            className="flex items-center justify-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg md:text-xl transition-all transform hover:scale-105 shadow-lg"
          >
            بازگشت به دوره‌ها
          </Link>
        </div>
      </div>
    </div>
  );
}

export default PaymentSuccess;

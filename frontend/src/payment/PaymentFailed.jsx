import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FiCopy, FiCheck } from "react-icons/fi";

function PaymentFailed() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  
  const transactionId = searchParams.get("transactionId");

  const copyToClipboard = (text) => {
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
    
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 px-4">
      <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-12 text-center max-w-md w-full">
        {/* آیکون خطا */}
        <div className="mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-red-400 rounded-full">
            <svg className="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3">
          پرداخت ناموفق
        </h2>
        
        <p className="text-gray-600 text-2xl mb-6">
          متأسفانه پرداخت شما انجام نشد
        </p>

        {/* کد پیگیری با دکمه کپی */}
        {transactionId && (
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <p className="text-xl text-gray-600 mb-2">کد پیگیری:</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 bg-white px-3 py-2 rounded border text-xs sm:text-sm font-mono break-all text-left">
                {transactionId}
              </code>
              <button
                onClick={() => copyToClipboard(transactionId)}
                className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition flex-shrink-0"
                title="کپی"
              >
                {copied ? <FiCheck size={20} /> : <FiCopy size={20} />}
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => navigate("/shoppingCard")}
            className="flex-1 bg-blue-600 text-white cursor-pointer py-3 px-6 rounded-lg hover:bg-blue-700 transition text-xl font-semibold"
          >
            بازگشت به سبد خرید
          </button>
          <button
            onClick={() => navigate("/")}
            className="flex-1 border border-gray-300 cursor-pointer py-3 px-6 rounded-lg hover:bg-gray-50 transition text-xl font-semibold"
          >
            صفحه اصلی
          </button>
        </div>
      </div>
    </div>
  );
}

export default PaymentFailed;

import { useEffect, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

function PaymentCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const hasRedirected = useRef(false); // ✅ جلوگیری از چند Redirect

  useEffect(() => {
    // ✅ اگه قبلاً redirect شده، دیگه اجرا نشه
    if (hasRedirected.current) return;

    const transactionId = searchParams.get("transactionId");
    const status = searchParams.get("status");

    console.log("📦 Callback params:", { transactionId, status });

    if (status === "success" && transactionId) {
      hasRedirected.current = true;
      navigate(`/payment/success?transactionId=${transactionId}`);
    } else {
      hasRedirected.current = true;
      navigate(`/payment/failed?transactionId=${transactionId || ""}`);
    }
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-xl">در حال هدایت...</p>
      </div>
    </div>
  );
}

export default PaymentCallback;

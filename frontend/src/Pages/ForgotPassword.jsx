import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import api from "../utils/api";

function ForgotPassword() {
  const { register, handleSubmit, formState: { errors }, reset } = useForm();
  const [step, setStep] = useState(1);  // 1: identifier, 2: OTP, 3: reset
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [userId, setUserId] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const onSubmitStep1 = async (data) => {
    try {
      setLoading(true);
      setError("");
      const result = await api.post("/auth/forgot-password", { identifier: data.contact });
      setUserId(result.data.userId);
      setMessage("کد تایید به شماره شما ارسال شد");
      setStep(2);
      reset();
    } catch (err) {
      setError(err.response?.data?.message || "خطا در ارسال کد");
    } finally {
      setLoading(false);
    }
  };

  const onSubmitStep2 = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError("");

      await api.post("/auth/verify-reset-otp", {
        userId,
        code: otp
      });

      setMessage("کد تایید شد");
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || "کد نامعتبر است");
    } finally {
      setLoading(false);
    }
  };

  const onSubmitStep3 = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError("");
      await api.post("/auth/reset-password", { userId, code: otp, newPassword });
      setMessage("رمز عبور با موفقیت تغییر کرد");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "خطا در تغییر رمز");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Overlay لودینگ
  const LoadingOverlay = () => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 flex flex-col items-center gap-6">
        <div className="relative">
          <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200"></div>
          <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-blue-600 absolute top-0"></div>
        </div>
        <p className="text-gray-600 dark:text-gray-300 text-2xl font-medium">
          در حال پردازش...
        </p>
      </div>
    </div>
  );

  // Step 1: ورود شماره/ایمیل
  if (step === 1) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] bg-gradient-to-b from-blue-50 to-white relative">
        {loading && <LoadingOverlay />}

        <form
          onSubmit={handleSubmit(onSubmitStep1)}
          className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md space-y-6"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center bg-gradient-to-r from-blue-600
           via-purple-600 to-pink-600 bg-clip-text text-transparent">فراموشی رمز عبور</h2>

          {error && (
            <div className="bg-red-100 text-red-700 rounded p-2 text-center">
              {error}
            </div>
          )}

          <div>
            <label className="block text-gray-700 text-2xl mb-2">ایمیل یا شماره موبایل</label>
            <input
              type="text"
              {...register("contact", { required: "این فیلد الزامی است" })}
              className="w-full border rounded-lg px-4 py-2 outline-none focus:border-blue-500"
            />
            {errors.contact && (
              <span className="text-red-500 text-lg">{errors.contact.message}</span>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white text-xl md:text-2xl font-medium py-3 rounded-xl shadow-lg hover:shadow-2xl
               transition-all duration-300 transform hover:scale-[1.02] active:scale-95 ${loading
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
              }`}
          >
            ارسال کد تایید
          </button>

          <p className="text-center text-gray-600 text-2xl font-semibold">
            <Link to="/login" className="text-blue-600 hover:underline">
              بازگشت به ورود
            </Link>
          </p>
        </form>
      </div>
    );
  }

  // Step 2: وارد کردن OTP
  if (step === 2) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] bg-gradient-to-b from-blue-50 to-white relative">
        {loading && <LoadingOverlay />}

        <form
          onSubmit={onSubmitStep2}
          className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md space-y-6"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center bg-gradient-to-r from-blue-600
           via-purple-600 to-pink-600 bg-clip-text text-transparent">وارد کردن کد تایید</h2>

          {message && (
            <div className="bg-green-100 text-green-700 rounded p-2 text-center">
              {message}
            </div>
          )}

          {error && (
            <div className="bg-red-100 text-red-700 rounded p-2 text-center">
              {error}
            </div>
          )}

          <div>
            <label className="block text-gray-700 mb-2">کد تایید</label>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full border rounded-lg px-4 py-2 outline-none focus:border-blue-500 text-center text-2xl tracking-widest"
              maxLength={6}
              placeholder="------"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !otp}
            className={`w-full bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white text-xl md:text-2xl font-medium py-3 rounded-xl shadow-lg hover:shadow-2xl
               transition-all duration-300 transform hover:scale-[1.02] active:scale-95 ${loading || !otp
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
              }`}
          >
            تایید کد
          </button>

          <p className="text-center text-gray-600 text-2xl font-semibold">
            <Link to="/login" className="text-blue-600 hover:underline">
              بازگشت به ورود
            </Link>
          </p>
        </form>
      </div>
    );
  }

  // Step 3: تنظیم رمز جدید
  if (step === 3) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] bg-gradient-to-b from-blue-50 to-white relative">
        {loading && <LoadingOverlay />}

        <form
          onSubmit={onSubmitStep3}
          className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md space-y-6"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center bg-gradient-to-r from-blue-600
           via-purple-600 to-pink-600 bg-clip-text text-transparent">رمز عبور جدید</h2>

          {message && (
            <div className="bg-green-100 text-green-700 rounded p-2 text-center">
              {message}
            </div>
          )}

          {error && (
            <div className="bg-red-100 text-red-700 rounded p-2 text-center">
              {error}
            </div>
          )}

          {/* ✅ اینجا تغییر کرد */}
          <div>
            <label className="block text-gray-700 mb-2">رمز عبور جدید</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full border rounded-lg px-4 py-2 pr-12 outline-none focus:border-blue-500"
                placeholder="حداقل 6 کاراکتر"
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-600 transition-colors"
              >
                {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !newPassword || newPassword.length < 6}
            className={`w-full bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white text-xl md:text-2xl font-medium py-3 rounded-xl shadow-lg hover:shadow-2xl
               transition-all duration-300 transform hover:scale-[1.02] active:scale-95 ${loading || !newPassword || newPassword.length < 6
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
              }`}
          >
            تغییر رمز عبور
          </button>

          <p className="text-center text-gray-600 text-2xl font-semibold">
            <Link to="/login" className="text-blue-600 hover:underline">
              بازگشت به ورود
            </Link>
          </p>
        </form>
      </div>
    );
  }
}

export default ForgotPassword;

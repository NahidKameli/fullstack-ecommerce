import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import { IoEye, IoEyeOff } from "react-icons/io5";
import api from "./utils/api"; 

function Register() {
  const { verifyOtp } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [error, setError] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [contact, setContact] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [reRenderKey, setReRenderKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendOtp = async (data) => {
  try {
    const mobileRegex = /^09\d{9}$/;

    if (!data.name?.trim()) {
      setError("نام الزامی است");
      return;
    }

    if (!data.contact?.trim()) {
      setError("شماره موبایل الزامی است");
      return;
    }

    console.log("📤 Sending to backend:", data.contact);

    if (!mobileRegex.test(data.contact.trim())) {
      setError("لطفاً شماره موبایل معتبر (09xxxxxxxxx) وارد کنید");
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(data.password)) {
      setError("رمز عبور باید حداقل ۸ کاراکتر، شامل حروف بزرگ، کوچک، عدد و کاراکتر خاص باشد");
      return;
    }

    setName(data.name.trim());
    setContact(data.contact.trim()); 
    setPassword(data.password.trim());
    setLoading(true);

    // ✅ استفاده از api + mobile
    const response = await api.post('/auth/send-otp', {
      mobile: data.contact.trim()
    });

    console.log("✅ OTP sent:", response.data);

    setError("");
    setReRenderKey(Date.now());
    setOtpSent(true);

  } catch (err) {
    console.error("❌ Error sending OTP:", err);
    setError(err.response?.data?.message || "خطا در ارتباط با سرور");
  } finally {
    setLoading(false);
  }
};


  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 6) {
      setError("لطفاً کد ۶ رقمی را وارد کنید");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const result = await verifyOtp(contact, otp, name, password);
      
      console.log("✅ Verify result:", result);

      if (result.success) {
        navigate("/userPanel");
      } else {
        setError(result.message || "تأیید کد ناموفق بود");
      }
    } catch (err) {
      console.error("❌ Verify failed:", err);
      setError("خطایی رخ داد. لطفاً دوباره تلاش کنید");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ✅ Loading Overlay در بیرون از div اصلی */}
      {loading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 flex flex-col items-center gap-6">
            <div className="relative">
              <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200"></div>
              <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-blue-600 absolute top-0"></div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-2xl font-medium">
              {otpSent ? 'در حال تأیید...' : 'در حال ارسال کد...'}
            </p>
          </div>
        </div>
      )}

      <div className="min-h-screen py-12 px-4">
        <div className="max-w-md mx-auto bg-white dark:bg-gray-800 border-2 border-blue-200 dark:border-blue-700 rounded-3xl shadow-2xl dark:shadow-blue-500/20 p-8 animate-[fadeIn_0.5s_ease]">
          
          {/* هدر */}
          <h2 className="text-3xl sm:text-4xl font-bold mb-8 text-center bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
             ثبت‌نام
          </h2>

          {/* پیام خطا */}
          {error && (
            <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 border-2 border-red-400 dark:border-red-600 rounded-xl text-red-700 dark:text-red-300 text-center animate-[fadeIn_0.3s_ease]">
              {error}
            </div>
          )}

          {!otpSent ? (
            <form key={`register-${reRenderKey}`} onSubmit={handleSubmit(handleSendOtp)} className="space-y-6">
              
              {/* فیلد نام */}
              <div>
                <label className="block mb-2 text-xl md:text-2xl font-medium text-gray-700 dark:text-gray-300">
                  👤 نام
                </label>
                <input
                  {...register("name", { required: "نام الزامی است" })}
                  className="w-full bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white px-4 py-3 rounded-xl text-lg focus:outline-none focus:ring-4 focus:ring-blue-500/50 dark:focus:ring-blue-400/50 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
                  autoComplete="off"
                  disabled={loading}
                />
                {errors.name && (
                  <p className="text-red-500 dark:text-red-400 text-sm mt-2 animate-[fadeIn_0.3s_ease]">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* فیلد موبایل */}
              <div>
                <label className="block mb-2 text-xl md:text-2xl font-medium text-gray-700 dark:text-gray-300">
                  📱 موبایل
                </label>
                <input
                  {...register("contact", { required: "موبایل الزامی است" })} 
                  className="w-full bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white px-4 py-3 rounded-xl text-lg focus:outline-none focus:ring-4 focus:ring-blue-500/50 dark:focus:ring-blue-400/50 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
                  autoComplete="off"
                  placeholder="09xxxxxxxxx"
                  disabled={loading} // ✅ اضافه شد
                />
                {errors.contact && (
                  <p className="text-red-500 dark:text-red-400 text-sm mt-2 animate-[fadeIn_0.3s_ease]">
                    {errors.contact.message}
                  </p>
                )}
              </div>

              {/* فیلد رمز عبور */}
              <div>
                <label className="block mb-2 text-xl md:text-2xl font-medium text-gray-700 dark:text-gray-300">
                  🔒 رمز عبور
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    {...register("password", { required: "رمز عبور الزامی است" })}
                    className="w-full bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white px-4 py-3 rounded-xl text-lg focus:outline-none focus:ring-4 focus:ring-blue-500/50 dark:focus:ring-blue-400/50 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
                    autoComplete="new-password"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-300"
                    disabled={loading} 
                  >
                    {showPassword ? <IoEyeOff size={24} /> : <IoEye size={24} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 dark:text-red-400 text-sm mt-2 animate-[fadeIn_0.3s_ease]">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* دکمه ارسال */}
              <button
                type="submit"
                disabled={loading} 
                className={`w-full text-xl font-medium py-3 rounded-xl shadow-lg transition-all duration-300 transform ${
                  loading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white hover:shadow-2xl hover:scale-[1.02] active:scale-95'
                }`}
              >
                {loading ? '⏳ در حال ارسال...' : ' ارسال کد یکبار مصرف'}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              {/* پیام ارسال کد */}
              <div className="bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-400 dark:border-blue-600 rounded-xl p-4 text-center animate-[fadeIn_0.3s_ease]">
                <p className="text-gray-700 dark:text-gray-300 text-xl">
                  کد تأیید به <strong className="text-blue-600 dark:text-blue-400">{contact}</strong> ارسال شد
                </p>
              </div>

              {/* فیلد OTP */}
              <div>
                <label className="block mb-2 text-xl font-medium text-gray-700 dark:text-gray-300 text-center">
                  🔐 کد OTP (۶ رقمی)
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && otp.length === 6 && !loading) {
                      e.preventDefault();
                      handleVerifyOtp();
                    }
                  }}
                  className="w-full bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white py-4 rounded-xl text-center text-3xl tracking-[0.5em] font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/50 dark:focus:ring-blue-400/50 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
                  placeholder="------"
                  autoComplete="off"
                  maxLength={6}
                  autoFocus
                  disabled={loading} 
                />
              </div>

              {/* دکمه تأیید */}
              <button
                onClick={handleVerifyOtp}
                disabled={otp.length !== 6 || loading}
                className={`w-full py-3 text-xl font-medium rounded-xl shadow-lg transition-all duration-300 transform ${
                  otp.length === 6 && !loading
                    ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white hover:shadow-2xl hover:scale-[1.02] active:scale-95'
                    : 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-500 cursor-not-allowed'
                }`}
              >
                {loading ? '⏳ در حال تأیید...' : `✓ تأیید کد و ثبت‌نام${otp.length === 6 ? ' ✓' : ''}`}
              </button>

              {/* دکمه بازگشت */}
              <button
                onClick={() => {
                  setOtpSent(false);
                  setOtp("");
                  setError("");
                }}
                disabled={loading} 
                className={`w-full text-xl font-medium py-3 rounded-xl shadow-lg transition-all duration-300 transform ${
                  loading
                    ? 'bg-gray-300 cursor-not-allowed'
                    : 'bg-gray-400 hover:bg-gray-500 dark:bg-gray-600 dark:hover:bg-gray-700 text-white hover:shadow-2xl hover:scale-[1.02] active:scale-95'
                }`}
              >
                ← بازگشت
              </button>
            </div>
          )}

          {/* لینک ورود */}
          <div className="text-center mt-8 pt-6 border-t-2 border-gray-200 dark:border-gray-700">
            <p className="text-gray-600 dark:text-gray-400 text-2xl mb-2">
              قبلاً ثبت‌نام کرده‌اید؟
            </p>
            <Link 
              to="/login" 
              className="text-blue-600 dark:text-blue-400 font-semibold text-2xl hover:underline hover:text-purple-600 dark:hover:text-purple-400 transition-colors n-300"
            >
              🔑 وارد شوید
            </Link>
         </div>
        </div>
      </div>
    </>
  );
} 

export default Register;

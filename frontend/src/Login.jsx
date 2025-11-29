import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import { IoEye, IoEyeOff } from "react-icons/io5";


console.log('🔍 API URL:', import.meta.env.VITE_API_URL);
function Login() {
  const { register, handleSubmit, formState: { errors }, reset } = useForm();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

const onSubmit = async (data) => {
  console.log("Login input values:", data);

  try {
    const result = await login(data.contact, data.password);
    
    if (!result.success) {
      setError(result.message || "ایمیل یا شماره موبایل یا رمز عبور اشتباه است");
      return;
    }

    reset();

    const userRole = (result.user?.role || '').toLowerCase().trim();
    console.log('🔍 User role:', userRole);

    let redirectTo;
    
    // ✅ اول چک کن آیا از صفحه خاصی اومده؟
    if (location.state?.from) {
      redirectTo = location.state.from;
    } else if (userRole === 'admin') {
      redirectTo = '/adminPanel';
    } else if (userRole === 'user') {
      redirectTo = '/userPanel';
    } else {
      redirectTo = '/eventsPage';
    }

    // اضافه کردن pendingItem به سبد
    const pendingItem = JSON.parse(localStorage.getItem("pendingPurchase"));
    if (pendingItem) {
      const shopCount = JSON.parse(localStorage.getItem("cartItems")) || [];
      const itemCounts = JSON.parse(localStorage.getItem("itemCounts")) || {};
      shopCount.push(pendingItem);
      itemCounts[pendingItem.id] = 1;
      localStorage.setItem("cartItems", JSON.stringify(shopCount));
      localStorage.setItem("itemCounts", JSON.stringify(itemCounts));
      localStorage.removeItem("pendingPurchase");
    }

    navigate(redirectTo, { replace: true });  // ✅ اضافه کردن replace
  } catch (err) {
    setError(err.message || "ارتباط با سرور برقرار نشد");
  }
};

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-md mx-auto bg-white dark:bg-gray-800 border-2 border-blue-200 dark:border-blue-700 rounded-3xl shadow-2xl dark:shadow-blue-500/20 p-8 animate-[fadeIn_0.5s_ease]">
        
        {/* هدر */}
        <h2 className="text-3xl sm:text-4xl font-bold mb-8 text-center bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
          ورود به حساب کاربری
        </h2>

        {/* پیام خطا */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 border-2 border-red-400 dark:border-red-600 rounded-xl text-red-700 dark:text-red-300 text-center animate-[fadeIn_0.3s_ease]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          {/* فیلد ایمیل/موبایل */}
          <div>
            <label className="block mb-2 text-xl md:text-2xl font-medium text-gray-700 dark:text-gray-300">
              📧 ایمیل یا شماره موبایل
            </label>
            <input
              {...register("contact", {
                required: "ایمیل یا شماره موبایل الزامی است",
                validate: (value) => {
                  const emailRegex = /^\S+@\S+\.\S+$/;
                  const mobileRegex = /^09\d{9}$/;
                  if (!emailRegex.test(value) && !mobileRegex.test(value)) {
                    return "ایمیل یا شماره موبایل نامعتبر است";
                  }
                  return true;
                },
              })}
              className="w-full bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white px-4 py-3 rounded-xl text-lg md:text-xl focus:outline-none focus:ring-4 focus:ring-blue-500/50 dark:focus:ring-blue-400/50 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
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
                {...register("password", {
                  required: "رمز عبور الزامی است",
                })}
                autoComplete="current-password" 
                className="w-full bg-gray-50 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white px-4 py-3 rounded-xl text-lg md:text-xl focus:outline-none focus:ring-4 focus:ring-blue-500/50 dark:focus:ring-blue-400/50 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-300"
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

          {/* دکمه ورود */}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white text-xl md:text-2xl font-medium py-3 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-95"
          >
             ورود
          </button>
        </form>

        {/* لینک‌های اضافی */}
        <div className="text-center mt-8 pt-6 border-t-2 border-gray-200 dark:border-gray-700 space-y-3">
          <p className="text-gray-600 dark:text-gray-400 text-2xl">
            حساب کاربری ندارید؟
          </p>
          <Link 
            to="/register" 
            className="block text-blue-600 dark:text-blue-400 font-semibold text-2xl hover:underline hover:text-purple-600 dark:hover:text-purple-400 transition-colors duration-300"
          >
            ✨ ثبت‌نام کنید
          </Link>
          <Link 
            to="/forgotpassword" 
            className="block te-600 dark:text-pink-400 font-semibold text-xl hover:underline hover:text-purple-600 dark:hover:text-purple-400 transition-colors duration-300 mt-2"
          >
            ❓ فراموشی رمز عبور؟
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;

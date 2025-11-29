import React, { useState, useEffect } from "react";
import api from "../utils/api";
import {
  FaUser,
  FaEnvelope,
  FaMobile,
  FaEdit,
  FaSave,
  FaTimes,
  FaCheckCircle,
  FaEye,
  FaEyeSlash
} from "react-icons/fa";

function ProfileSection({ user, checkAuth }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", mobile: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [passwordMessage, setPasswordMessage] = useState({ type: "", text: "" });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  useEffect(() => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
      mobile: user?.mobile || ""
    });
  }, [user]);

  // ✅ به‌روزرسانی پروفایل
  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    if (!formData.name || (!formData.email && !formData.mobile)) {
      setMessage({
        type: "error",
        text: "لطفاً نام و حداقل یکی از ایمیل یا موبایل را وارد کنید"
      });
      setLoading(false);
      return;
    }

    try {
      await api.put('/users/profile', formData);
      setMessage({
        type: "success",
        text: "پروفایل با موفقیت به‌روزرسانی شد"
      });
      setIsEditing(false);
      await checkAuth();
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "خطا در به‌روزرسانی پروفایل"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
      mobile: user?.mobile || ""
    });
    setIsEditing(false);
    setMessage({ type: "", text: "" });
  };

  // ✅ تغییر رمز عبور
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage({ type: "", text: "" });

    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "لطفاً تمام فیلدها را پر کنید"
      });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordMessage({
        type: "error",
        text: "رمز عبور جدید باید حداقل ۶ کاراکتر باشد"
      });
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "رمز عبور جدید و تکرار آن مطابقت ندارند"
      });
      return;
    }

    setLoading(true);

    try {
      await api.put('/users/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      setPasswordMessage({
        type: "success",
        text: "رمز عبور با موفقیت تغییر یافت"
      });

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      setTimeout(() => {
        setShowPasswordForm(false);
        setPasswordMessage({ type: "", text: "" });
      }, 2000);

    } catch (error) {
      setPasswordMessage({
        type: "error",
        text: error.response?.data?.message || "خطا در تغییر رمز عبور"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* 📝 فرم پروفایل */}
      <div className="bg-white p-8 rounded-2xl shadow-xl mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800">اطلاعات پروفایل</h2>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 bg-blue-600 text-lg md:text-xl text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              <FaEdit /> ویرایش
            </button>
          ) : (
            <button
              onClick={handleCancel}
              className="flex items-center gap-2 text-lg md:text-xl bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
            >
              <FaTimes /> لغو
            </button>
          )}
        </div>

        <form onSubmit={handleUpdate} className="space-y-6">
          {/* نام */}
          <div>
            <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2 text-xl md:text-2xl">
              <FaUser className="text-blue-500" />
              نام <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              disabled={!isEditing}
              placeholder="نام خود را وارد کنید"
              maxLength={50}
              className={`w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 text-lg ${isEditing
                ? "border-blue-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                : "border-gray-200 bg-gray-50 cursor-not-allowed"
                }`}
            />
          </div>

          {/* ایمیل */}
          <div>
            <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2 text-xl md:text-2xl">
              <FaEnvelope className="text-green-700" />
              ایمیل
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              disabled={!isEditing}
              placeholder="ایمیل خود را وارد کنید"
              maxLength={60}
              className={`w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 text-lg ${isEditing
                ? "border-green-300 focus:border-green-500 focus:ring-2 focus:ring-green-200"
                : "border-gray-200 bg-gray-50 cursor-not-allowed"
                }`}
            />
          </div>

          {/* موبایل */}
          <div>
            <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2 text-xl md:text-2xl">
              <FaMobile className="text-purple-500" />
              موبایل
            </label>
            <input
              type="text"
              value={formData.mobile}
              onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
              disabled={!isEditing}
              placeholder="شماره موبایل خود را وارد کنید"
              maxLength={11}
              className={`w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 text-lg ${isEditing
                ? "border-purple-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                : "border-gray-200 bg-gray-50 cursor-not-allowed"
                }`}
            />
          </div>

          {/* دکمه ذخیره */}
          {isEditing && (
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center text-xl gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>⏳ در حال ذخیره...</>
              ) : (
                <>
                  <FaSave /> ذخیره تغییرات
                </>
              )}
            </button>
          )}
        </form>

        {/* پیام‌ها */}
        {message.text && (
          <div
            className={`mt-6 p-4 rounded-lg animate-fade-in ${message.type === "success"
              ? "bg-green-100 text-green-700 border border-green-300"
              : "bg-red-100 text-red-700 border border-red-300"
              }`}
          >
            <p className="flex items-center gap-2">
              {message.type === "success" ? <FaCheckCircle /> : <FaTimes />}
              {message.text}
            </p>
          </div>
        )}
      </div>

      {/* 🔐 بخش تغییر رمز عبور */}
      <div className="bg-white p-8 rounded-2xl shadow-xl mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800">تغییر رمز عبور</h2>
          <button
            onClick={() => {
              setShowPasswordForm(!showPasswordForm);
              setPasswordMessage({ type: "", text: "" });
              setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
              });
              setShowPasswords({ current: false, new: false, confirm: false });
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition text-lg md:text-xl ${showPasswordForm
              ? "bg-red-600 text-white hover:bg-red-700"
              : "bg-purple-600 text-white hover:bg-purple-700"
              }`}
          >
            {showPasswordForm ? (
              <>
                <FaTimes /> لغو
              </>
            ) : (
              <>
                <FaEdit /> تغییر رمز
              </>
            )}
          </button>
        </div>

        {showPasswordForm && (
          <form onSubmit={handleChangePassword} className="space-y-6 animate-fade-in">
            {/* رمز فعلی */}
            <div>
              <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2 text-xl md:text-2xl">
                🔒 رمز عبور فعلی <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPasswords.current ? "text" : "password"}
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({
                    ...passwordData,
                    currentPassword: e.target.value
                  })}
                  placeholder="رمز عبور فعلی خود را وارد کنید"
                  className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-300 text-lg pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords({
                    ...showPasswords,
                    current: !showPasswords.current
                  })}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 text-xl"
                >
                  {showPasswords.current ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* رمز جدید */}
            <div>
              <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2 text-xl md:text-2xl">
                🔐 رمز عبور جدید <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPasswords.new ? "text" : "password"}
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({
                    ...passwordData,
                    newPassword: e.target.value
                  })}
                  placeholder="رمز عبور جدید (حداقل ۶ کاراکتر)"
                  className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-300 text-lg pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords({
                    ...showPasswords,
                    new: !showPasswords.new
                  })}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 text-xl"
                >
                  {showPasswords.new ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* تکرار رمز جدید */}
            <div>
              <label className="flex items-center gap-2 text-gray-700 font-semibold mb-2 text-xl md:text-2xl">
                ✅ تکرار رمز عبور جدید <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPasswords.confirm ? "text" : "password"}
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({
                    ...passwordData,
                    confirmPassword: e.target.value
                  })}
                  placeholder="رمز عبور جدید را دوباره وارد کنید"
                  className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-300 text-lg pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords({
                    ...showPasswords,
                    confirm: !showPasswords.confirm
                  })}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 text-xl"
                >
                  {showPasswords.confirm ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* دکمه ذخیره */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center text-xl gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>⏳ در حال ذخیره...</>
              ) : (
                <>
                  <FaSave /> ذخیره رمز جدید
                </>
              )}
            </button>

            {/* پیام‌ها */}
            {passwordMessage.text && (
              <div
                className={`p-4 rounded-lg animate-fade-in ${passwordMessage.type === "success"
                  ? "bg-green-100 text-green-700 border border-green-300"
                  : "bg-red-100 text-red-700 border border-red-300"
                  }`}
              >
                <p className="flex items-center gap-2">
                  {passwordMessage.type === "success" ? <FaCheckCircle /> : <FaTimes />}
                  {passwordMessage.text}
                </p>
              </div>
            )}
          </form>
        )}
      </div>
    </>
  );
}

export default ProfileSection;

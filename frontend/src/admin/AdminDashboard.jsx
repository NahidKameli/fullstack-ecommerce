import { useState } from "react";
import { FaNewspaper, FaCalendarAlt, FaUsers, FaMoneyBillWave, FaBook, FaMusic, FaEnvelope } from "react-icons/fa";
import ArticlesManager from "./ArticlesManager";
import EventsManager from "./EventsManager";
import UsersManager from "./UsersManager";
import TransactionsManager from "./TransactionsManager";
import CoursesManager from "./CoursesManager";
import SubliminalsManager from "./SubliminalsManager";
import AdminOverview from "./AdminOverview";
import { IoExitOutline } from "react-icons/io5";
import { useAuth } from "../hooks/useAuth"; // فرض می‌کنم مسیر درست useAuth اینه
import { useNavigate } from "react-router-dom";
import ContactsManager from "./ContactsManager";

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* سایدبار */}
      <div className="w-full md:w-56 lg:w-64 bg-white shadow-lg p-3 sm:p-4 md:h-screen md:sticky md:top-0 order-first md:order-last">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6 text-center md:text-right">
          مدیریت سایت
        </h2>
        <ul className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-1 gap-2 md:space-y-2 ">
          {[
            { tab: "overview", label: "داشبورد", icon: <FaNewspaper /> },
            { tab: "courses", label: "دوره‌ها", icon: <FaBook /> },
            { tab: "events", label: "ایونت‌ها", icon: <FaCalendarAlt /> },
            { tab: "subliminals", label: "سابلیمینال‌ها", icon: <FaMusic /> },
            { tab: "articles", label: "مقاله‌ها", icon: <FaNewspaper /> },
            { tab: "users", label: "کاربران", icon: <FaUsers /> },
            { tab: "transactions", label: "تراکنش‌ها", icon: <FaMoneyBillWave /> },
            { tab: "contacts", label: "پیام‌ها", icon: <FaEnvelope /> },
            { tab: "exit", label: "خروج", icon: <IoExitOutline /> },
          ].map(({ tab, label, icon }) => (
            <li key={tab}>
              <button
                onClick={() => {
                  if (tab === "exit") {
                    handleLogout();
                  } else {
                    setActiveTab(tab);
                  }
                }}
                className={`w-full text-right py-2 px-2 sm:px-3 rounded-lg flex items-center justify-end gap-2 text-xl md:text-2xl ${
                  activeTab === tab ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-blue-100"
                } transition duration-300`}
              >
                {label} {icon}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* محتوای اصلی */}
      <div className="flex-1 p-2 sm:p-4 md:p-6 overflow-y-hidden">
        <div className="container mx-auto max-w-5xl">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-4 sm:mb-6 text-center">
            پنل مدیریت
          </h1>
          <div className="overflow-x-auto">
            {activeTab === "overview" && <AdminOverview />}
            {activeTab === "courses" && <CoursesManager />}
            {activeTab === "events" && <EventsManager />}
            {activeTab === "subliminals" && <SubliminalsManager />}
            {activeTab === "articles" && <ArticlesManager />}
            {activeTab === "users" && <UsersManager />}
            {activeTab === "transactions" && <TransactionsManager />}
            {activeTab === "contacts" && <ContactsManager  />}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
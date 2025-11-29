import { IoCartOutline, IoHomeOutline, IoLogOutOutline, IoPersonOutline } from "react-icons/io5";
import { FaBookOpen, FaUsers, FaUserCog } from "react-icons/fa";
import { MdArticle } from "react-icons/md";
import { GiMeditation } from "react-icons/gi";
import { Link, useLocation } from "react-router-dom";
import { Badge, Menu, MenuItem, IconButton } from "@mui/material";
import AccountCircle from "@mui/icons-material/AccountCircle";
import { useState } from "react";
import { useAuth } from "./hooks/useAuth";

const Header = ({ shop }) => {
  const location = useLocation();
  const { isAuthenticated, logout, user, loading } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenu = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = () => {
    logout();
    handleClose();
  };

  if (loading) {
    return (
      <header className="bg-white dark:bg-gray-900 py-4 flex justify-center shadow-lg">
        <div className="text-blue-600 dark:text-blue-400 text-xl animate-pulse">در حال بارگذاری...</div>
      </header>
    );
  }

  const userRole = (user?.role || 'user').toLowerCase().trim();

  const tabs = [
    { label: "خانه", icon: <IoHomeOutline size={22} />, path: "/" },
    { label: "دوره‌ها", icon: <FaBookOpen size={22} />, path: "/coursePage" },
    { label: "رویدادها", icon: <FaUsers size={22} />, path: "/eventsPage" },
    { label: "سابلیمینال", icon: <GiMeditation size={22} />, path: "/subPage" },
    { label: "مقالات", icon: <MdArticle size={22} />, path: "/articlePage" },
    { label: "سبد", icon: <IoCartOutline size={22} />, path: "/shoppingCard", badge: shop },
  ];

  return (
    <>
      {/* هدر اصلی - دسکتاپ */}
      <header className="bg-gradient-to-l from-blue-600 via-blue-500 to-white dark:from-blue-900 dark:via-blue-800 dark:to-gray-900 
      py-3 px-4 sm:px-10 flex justify-between items-center shadow-2xl dark:shadow-blue-500/20 fixed top-0 left-0 right-0 z-50 w-full backdrop-blur-sm bg-opacity-95 dark:bg-opacity-95">
        
        {/* لوگو */}
        <Link to="/" className="flex items-center gap-3 group">
          <img
            src="/assets/IMG_20250620_212536_912.jpg"
            className="w-14 sm:w-16 rounded-full shadow-lg border-2 border-white dark:border-blue-400 group-hover:scale-110 transition-transform duration-300"
            alt="logo"
          />
          <span className="hidden sm:block text-white hover:text-blue-200 dark:text-blue-100 font-bold text-lg">
            Angel Happiiness
          </span>
        </Link>

        {/* ناوبری دسکتاپ */}
        <nav className="hidden md:flex gap-6 lg:gap-10 text-xl lg:text-2xl font-medium">
          {[
            { name: "خانه", path: "/" },
            { name: "دوره‌ها", path: "/coursePage" },
            { name: "دور‌همی‌ها", path: "/eventsPage" },
            { name: "سابلیمینال", path: "/subPage" },
            { name: "مقالات", path: "/articlePage" },
            { name: "تماس با ما", path: "/contactPage" },
            { name: "درباره ما", path: "/aboutPage" },
          ].map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`relative text-white dark:text-blue-100 hover:text-blue-200 dark:hover:text-white transition-all duration-300 ${
                location.pathname === item.path ? "font-bold" : ""
              }`}
            >
              {item.name}
              {location.pathname === item.path && (
                <span className="absolute -bottom-1 left-0 w-full h-1 bg-yellow-200 dark:bg-blue-400 rounded-full animate-[fadeIn_0.3s_ease]"></span>
              )}
            </Link>
          ))}
        </nav>

        {/* دکمه‌های سبد خرید و ورود/خروج */}
        <div className="flex items-center gap-3 sm:gap-5">
          <Link to="/shoppingCard" className="relative group">
            <Badge 
              color="secondary" 
              badgeContent={shop} 
              showZero
              sx={{
                '& .MuiBadge-badge': {
                  //backgroundColor: '#2563eb',
                  color: 'white',
                  fontWeight: 'bold',
                }
              }}
            >
              <IoCartOutline 
                className="text-blue-600 dark:text-blue-100 group-hover:scale-110 transition-transform duration-300" 
                size={30} 
              />
            </Badge>
          </Link>

          {!isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <button className="bg-blue-600 dark:bg-blue-800/30 hover:bg-blue-700 dark:hover:bg-blue-700/50 text-white backdrop-blur-sm border border-blue-700 dark:border-blue-400/30 cursor-pointer text-lg sm:text-xl px-4 py-2 rounded-xl transition-all duration-300 hover:shadow-lg">
                  ورود
                </button>
              </Link>
              <Link to="/register">
                <button className="bg-white dark:bg-blue-600 hover:bg-blue-50 dark:hover:bg-blue-700 text-blue-600 dark:text-white cursor-pointer text-lg sm:text-xl px-5 py-2 rounded-xl font-bold shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105">
                  ثبت نام
                </button>
              </Link>
            </div>
          ) : (
            <div>
              <IconButton 
                onClick={handleMenu} 
                sx={{ 
                  color: 'primary.main',
                  '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' }
                }}
              >
                <AccountCircle fontSize="large" />
              </IconButton>
              <Menu 
                anchorEl={anchorEl} 
                open={Boolean(anchorEl)} 
                onClose={handleClose}
                PaperProps={{
                  sx: {
                    mt: 1,
                    borderRadius: 2,
                    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                  }
                }}
              >
                {userRole === "admin" ? [
                  <MenuItem key="admin-panel" onClick={handleClose}>
                    <Link to="/adminPanel" className="flex items-center gap-3 text-lg text-blue-600 dark:text-blue-400 font-medium w-full">
                      <FaUserCog size={20} />
                      پنل ادمین
                    </Link>
                  </MenuItem>,
                  <MenuItem
                    key="admin-logout"
                    onClick={handleLogout}
                    className="flex items-center gap-3 text-red-600 dark:text-red-400 text-lg font-medium"
                  >
                    <IoLogOutOutline size={20} />
                    خروج
                  </MenuItem>
                ] : [
                  <MenuItem key="user-panel" onClick={handleClose}>
                    <Link to="/userPanel" className="flex items-center gap-3 text-lg text-blue-600 dark:text-blue-400 font-medium w-full">
                      <IoPersonOutline size={20} />
                      پنل کاربری
                    </Link>
                  </MenuItem>,
                  <MenuItem key="transActions" onClick={handleClose}>
                    <Link to="/transactions" className="flex items-center gap-3 text-lg text-blue-600 dark:text-blue-400 font-medium w-full">
                      <IoCartOutline size={20} />
                      تراکنش‌ها
                    </Link>
                  </MenuItem>,
                  <MenuItem
                    key="user-logout"
                    onClick={handleLogout}
                    className="flex items-center gap-3 text-red-600 dark:text-red-400 text-lg font-medium"
                  >
                    <IoLogOutOutline size={20} />
                    خروج
                  </MenuItem>
                ]}
              </Menu>
            </div>
          )}
        </div>
      </header>

      {/* فاصله برای هدر ثابت */}
      <div className="h-20 md:h-16"></div>

      {/* ناوبری پایین صفحه برای موبایل */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t-2 border-blue-200 dark:border-blue-800 
      shadow-2xl dark:shadow-blue-500/20 flex justify-around items-center py-3 z-50 backdrop-blur-sm bg-opacity-95 dark:bg-opacity-95">
        {tabs.map((tab) => (
          <Link
            key={tab.path}
            to={tab.path}
            className={`flex flex-col items-center text-xs transition-all duration-300 ${
              location.pathname === tab.path 
                ? "text-blue-600 dark:text-blue-400 scale-110" 
                : "text-gray-500 dark:text-gray-400"
            }`}
          >
            {tab.badge ? (
              <Badge 
                color="primary" 
                badgeContent={tab.badge} 
                showZero
                sx={{
                  '& .MuiBadge-badge': {
                    fontSize: '0.65rem',
                    minWidth: '18px',
                    height: '18px',
                    backgroundColor: '#2563eb',
                  }
                }}
              >
                {tab.icon}
              </Badge>
            ) : (
              tab.icon
            )}
            <span className={`mt-1 text-xl ${
              location.pathname === tab.path ? "font-bold" : ""
            }`}>
              {tab.label}
            </span>
          </Link>
        ))}
      </nav>
    </>
  );
};

export default Header;

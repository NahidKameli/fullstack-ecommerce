import { useEffect, useState } from 'react';
import { Route, Routes, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import Header from './Header';
import HomePage from './Pages/HomePage';
import Footer from './Footer';
import UserPanel from './user/UserPanel';
import CoursePage from './Pages/CoursePage';
import Register from './Register';
import Login from './Login';
import ShoppingCard from './Home/ShoppingCard';
import EventsPage from './Pages/EventsPage';
import ArticlePage from './Pages/ArticlePage';
import ContactPage from './Pages/ContactPage';
import AboutPage from './Pages/AboutPage';
import Quote from './Quote';
import { usePersianNumbers } from './utils/usePersianNumbers';
import SubPage from './Pages/SubPage';
import AdminDashboard from './admin/AdminDashboard';
import ArticleDetail from './Articles/ArticleDetail';
import CourseModal from './modal/CourseModal';
import ForgotPassword from './Pages/ForgotPassword';
import TransActions from './user/TransActions';
import PaymentCallback from './payment/PaymentCallback';
import PaymentSuccess from './payment/PaymentSuccess';
import PaymentFailed from './payment/PaymentFailed';

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

// ✅ AppContent (داخل AuthProvider، useAuth OK)
function AppContent() {
  const [shopCount, setShopCount] = useState([]);
  const [itemCounts, setItemCounts] = useState({});
  const [courseModal, setCourseModal] = useState({ isOpen: false, content: null });
  const location = useLocation();
  const { loading, isAuthenticated, user } = useAuth();  // ✅ useAuth داخل AuthProvider

  usePersianNumbers();

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cartItems")) || [];
    const savedCounts = JSON.parse(localStorage.getItem("itemCounts")) || {};
    setShopCount(savedCart);
    setItemCounts(savedCounts);
  }, []);

  // ✅ ذخیره در LocalStorage
  useEffect(() => {
    if (shopCount.length > 0 || Object.keys(itemCounts).length > 0) {
      localStorage.setItem("cartItems", JSON.stringify(shopCount));
      localStorage.setItem("itemCounts", JSON.stringify(itemCounts));
    }
  }, [shopCount, itemCounts]);

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'cartItems' && e.newValue) {
        const newCart = JSON.parse(e.newValue);
        setShopCount(newCart);
      }
      if (e.key === 'itemCounts' && e.newValue) {
        const newCounts = JSON.parse(e.newValue);
        setItemCounts(newCounts);
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // ✅ لودینگ مدرن
  if (loading) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-blue-50 to-white flex items-center justify-center z-50">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200"></div>
            <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-blue-600 absolute top-0"></div>
          </div>
          <p className="text-gray-600 text-2xl font-medium">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  // ✅ ProtectedRoute component (داخل AuthProvider، useAuth OK)
  const ProtectedRoute = ({ children, requiredRole }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    }
    if (requiredRole && user?.role !== requiredRole) {
      return <Navigate to="/userPanel" replace />;  // admin فقط admin
    }
    return children;
  };

  return (
    <div>
      <Header shop={shopCount.length} />
      <Quote />
      <Routes>
        <Route
          path='/'
          element={<HomePage shopCount={shopCount} setShopCount={setShopCount} itemCounts={itemCounts} setItemCounts={setItemCounts} />}
        />
        <Route path="/userPanel" element={<ProtectedRoute><UserPanel /></ProtectedRoute>} />
        <Route path="/transactions" element={<ProtectedRoute><TransActions /></ProtectedRoute>} />
        <Route path="/adminPanel" element={<ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route
          path="/coursePage"
          element={<CoursePage shopCount={shopCount} setShopCount={setShopCount} setItemCounts={setItemCounts} itemCounts={itemCounts} setModalData={setCourseModal} />}
        />
        <Route
          path="/eventsPage"
          element={<EventsPage shopCount={shopCount} setShopCount={setShopCount} setItemCounts={setItemCounts} itemCounts={itemCounts} />}
        />
        <Route
          path="/subPage"
          element={<SubPage shopCount={shopCount} setShopCount={setShopCount} setItemCounts={setItemCounts} itemCounts={itemCounts} setModalData={setCourseModal} />}
        />
        <Route path="/articlePage" element={<ArticlePage />} />
        <Route path="/contactPage" element={<ContactPage />} />
        <Route path="/aboutPage" element={<AboutPage />} />
        <Route
          path="/shoppingCard"
          element={<ProtectedRoute><ShoppingCard itemCounts={itemCounts} setItemCounts={setItemCounts} shopCount={shopCount} setShopCount={setShopCount} /></ProtectedRoute>}
        />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgotpassword" element={<ForgotPassword />} />
        <Route path='/payment/callback' element={<PaymentCallback />} />
        <Route path="/payment/success" element={<PaymentSuccess />} />
        <Route path="/payment/failed" element={<PaymentFailed />} />
        <Route path="/article/:id" element={<ArticleDetail />} />
      </Routes>
      {courseModal.isOpen && <CourseModal modalData={courseModal} setModalData={setCourseModal} />}
      <Footer />
    </div>
  );
}

export default App;

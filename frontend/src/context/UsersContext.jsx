import { createContext, useState, useEffect } from "react";

const UsersContext = createContext();

export const UsersProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // گرفتن لیست کاربران از API واقعی
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/api/users"); // مسیر واقعی
      const data = await res.json();
      if (res.ok) setUsers(data);
      else setError(data.message || "خطا در بارگذاری کاربران");
    } catch (err) {
      console.error("Error fetching users:", err);
      setError("خطا در بارگذاری کاربران");
    } finally {
      setLoading(false);
    }
  };

  // افزودن کاربر جدید (آپدیت UI بعد از ثبت‌نام)
  const addUser = (user) => setUsers(prev => [...prev, user]);

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <UsersContext.Provider value={{ users, addUser, fetchUsers, loading, error }}>
      {children}
    </UsersContext.Provider>
  );
};

export default UsersContext;

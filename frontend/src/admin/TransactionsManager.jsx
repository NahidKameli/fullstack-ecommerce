import React, { useState } from "react";
import useCrudManager from "../hooks/useCrudManager";
import TransactionsTable from "./TransactionsTable"; 

function TransactionsManager() {
  const [search, setSearch] = useState("");
  
  const {
    items: transactions,
    loading,
    error,
    currentPage,
    totalPages,
    total,
    setCurrentPage,
  } = useCrudManager("admin/transactions", true);

  const filteredTransactions = transactions.filter((t) =>
    t.userId?.name?.toLowerCase().includes(search.toLowerCase()) ||
    t.userId?.email?.toLowerCase().includes(search.toLowerCase())
  );

  console.log("🔍 Transactions data:", transactions);
  console.log("🔍 Loading:", loading);
  console.log("🔍 Error:", error);
  console.log("🔍 Filtered:", filteredTransactions);

  return (
    <div>
      {/* هدر */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
          مدیریت تراکنش‌ها
        </h2>
        <div className="text-sm sm:text-base text-black bg-blue-50 px-4 py-2 rounded-lg">
          تعداد کل: <span className="font-bold text-blue-600">{total || transactions.length}</span>
        </div>
      </div>

      {/* جستجو */}
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="جستجو بر اساس نام یا ایمیل کاربر..."
        className="w-full max-w-md px-4 py-3 text-base md:text-lg text-gray-600 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition duration-300 mb-6"
      />

      {/* خطا */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          ❌ {error}
        </div>
      )}

      {/* لودینگ */}
      {loading && (
        <div className="text-center text-gray-600 text-lg sm:text-xl animate-pulse">
          در حال بارگذاری تراکنش‌ها...
        </div>
      )}

      {/* پیام خالی */}
      {!loading && filteredTransactions.length === 0 && (
        <div className="text-center text-gray-500 py-8 bg-gray-50 rounded-lg">
          📭 هیچ تراکنشی یافت نشد.
        </div>
      )}

      {/* ✅ جدول (کامپوننت جدا) */}
      {!loading && filteredTransactions.length > 0 && (
        <TransactionsTable filteredTransactions={filteredTransactions} />
      )}

      {/* صفحه‌بندی */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6 text-2xl">
          <button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-gray-300 hover:bg-blue-700 transition"
          >
            قبلی
          </button>
          <span className="px-4 py-2 bg-gray-100 rounded">
            صفحه {currentPage} از {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-gray-300 hover:bg-blue-700 transition"
          >
            بعدی
          </button>
        </div>
      )}
    </div>
  );
}

export default TransactionsManager;

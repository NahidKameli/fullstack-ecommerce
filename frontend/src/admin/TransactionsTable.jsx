

function TransactionsTable({ filteredTransactions }) {
  return (
    <>
      {/* جدول دسکتاپ */}
      <div className="overflow-x-auto bg-white rounded-lg shadow-lg hidden md:block">
        <table className="w-full text-center table-auto">
          <thead>
            <tr className="bg-blue-600 text-white text-2xl">
              <th className="py-3 px-4">کاربر</th>
              <th className="py-3 px-4">نوع</th>
              <th className="py-3 px-4">مبلغ نهایی</th>
              <th className="py-3 px-4">تخفیف</th>
              <th className="py-3 px-4">وضعیت</th>
              <th className="py-3 px-4">تاریخ</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.map((transaction) => (
              <tr
                key={transaction._id}
                className="border-b border-gray-200 hover:bg-gray-50 transition duration-200 text-2xl"
              >
                <td className="py-3 px-4 text-gray-700">
                  <div className="font-medium">{transaction.userId?.name || "نامشخص"}</div>
                  <div className="text-sm text-gray-500">{transaction.userId?.email || "-"}</div>
                </td>
                {/* ✅ اصلاح نمایش نوع - از items استفاده می‌کنه */}
                <td className="py-3 px-4 text-gray-600">
                  {transaction.items?.map((item, idx) => (
                    <div key={idx} className="text-xl">
                      {item.type === "course" && "📚 دوره"}
                      {item.type === "event" && "📅 ایونت"}
                      {item.type === "subliminal" && "🎵 سابلیمینال"}
                      {item.title && `: ${item.title}`}
                    </div>
                  )) || "نامشخص"}
                </td>
                <td className="py-3 px-4 text-gray-700 font-medium">
                  {transaction.finalAmount?.toLocaleString("fa-IR") || 0} تومان
                </td>
                <td className="py-3 px-4 text-gray-600">
                  {transaction.discount > 0 
                    ? `${transaction.discount.toLocaleString("fa-IR")} تومان` 
                    : "-"}
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`px-3 py-1 rounded-full text-lg font-medium ${
                      transaction.status === "completed"
                        ? "bg-green-100 text-green-700"
                        : transaction.status === "pending"
                        ? "bg-yellow-100 text-yellow-700"
                        : transaction.status === "failed"
                        ? "bg-red-100 text-red-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {transaction.status === "completed" && "✅ موفق"}
                    {transaction.status === "pending" && "⏳ در انتظار"}
                    {transaction.status === "failed" && "❌ ناموفق"}
                    {transaction.status === "cancelled" && "🚫 لغو شده"}
                  </span>
                </td>
                <td className="py-3 px-4 text-gray-600">
                  {new Date(transaction.createdAt).toLocaleDateString("fa-IR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* کارت موبایل */}
      <div className="md:hidden grid gap-4 text-2xl">
        {filteredTransactions.map((transaction) => (
          <div
            key={transaction._id}
            className="border rounded-lg p-4 bg-white shadow-sm"
          >
            <div className="flex justify-between mb-2 border-b pb-2">
              <span className="font-semibold text-gray-700">کاربر:</span>
              <div className="text-left">
                <div className="font-medium">{transaction.userId?.name || "نامشخص"}</div>
                <div className="text-sm text-gray-500">{transaction.userId?.email || "-"}</div>
              </div>
            </div>
            {/* ✅ اصلاح نمایش نوع در موبایل - از items استفاده می‌کنه */}
            <div className="flex justify-between mb-2">
              <span className="font-semibold text-gray-700">نوع:</span>
              <div className="text-left">
                {transaction.items?.map((item, idx) => (
                  <div key={idx} className="text-sm">
                    {item.type === "course" && "📚 دوره"}
                    {item.type === "event" && "📅 ایونت"}
                    {item.type === "subliminal" && "🎵 سابلیمینال"}
                    {item.title && `: ${item.title}`}
                  </div>
                )) || "نامشخص"}
              </div>
            </div>
            <div className="flex justify-between mb-2">
              <span className="font-semibold text-gray-700">مبلغ نهایی:</span>
              <span className="font-medium">
                {transaction.finalAmount?.toLocaleString("fa-IR") || 0} تومان
              </span>
            </div>
            {transaction.discount > 0 && (
              <div className="flex justify-between mb-2">
                <span className="font-semibold text-gray-700">تخفیف:</span>
                <span className="text-green-600">
                  {transaction.discount.toLocaleString("fa-IR")} تومان
                </span>
              </div>
            )}
            <div className="flex justify-between mb-2">
              <span className="font-semibold text-gray-700">وضعیت:</span>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  transaction.status === "completed"
                    ? "bg-green-100 text-green-700"
                    : transaction.status === "pending"
                    ? "bg-yellow-100 text-yellow-700"
                    : transaction.status === "failed"
                    ? "bg-red-100 text-red-700"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {transaction.status === "completed" && "✅ موفق"}
                {transaction.status === "pending" && "⏳ در انتظار"}
                {transaction.status === "failed" && "❌ ناموفق"}
                {transaction.status === "cancelled" && "🚫 لغو شده"}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t">
              <span className="font-semibold text-gray-700">تاریخ:</span>
              <span className="text-gray-600">
                {new Date(transaction.createdAt).toLocaleDateString("fa-IR")}
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export default TransactionsTable;

function SearchFilter({ search, setSearch, filter, setFilter }) {

  return (
    <div className="flex flex-col md:flex-row items-center justify-between my-8 gap-4">
      {/* فیلتر */}
      <select
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="border rounded-lg px-3 py-1 text-lg md:text-xl w-full md:w-auto"
      >
        <option value="all" className="text-black">همه دوره‌ها</option>
        <option value="popular">محبوب‌ترین</option>
        <option value="newest">جدیدترین</option>
        <option value="cheapest">ارزان‌ترین</option>
      </select>

      {/* سرچ */}

      <input
        type="text"
        placeholder="جستجو براساس عنوان..."
        value={search}
        onChange={(e) => setSearch(e.target.value.toLowerCase())}
        className="border rounded-lg px-4 py-2 text-lg md:text-xl flex-1 w-full md:w-auto"
      />

    </div>
  );
}

export default SearchFilter;

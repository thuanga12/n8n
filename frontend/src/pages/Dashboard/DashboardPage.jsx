import React, { useEffect, useMemo, useState } from "react";
import DashboardStats from "../../components/DashboardStats";
import DashboardCharts from "../../components/DashboardCharts";
import DashboardTable from "../../components/DashboardTable";
import { getHighlandReviews } from "../../api/reviewApi"; // Gọi API Backend

// ==========================================
// TRANG TỔNG QUAN (DASHBOARD)
// Nơi chứa các component con như Stats (chỉ số), Charts (biểu đồ), Table (Bảng)
// ==========================================
export default function DashboardPage() {
  // 1. CÁC STATE QUẢN LÝ DỮ LIỆU
  const [reviews, setReviews] = useState([]); // Chứa dữ liệu review của trang hiện tại (tối đa 10 dòng)
  const [allReviewsForFilter, setAllReviewsForFilter] = useState([]); // Chứa toàn bộ dữ liệu (tối đa 1000) để vẽ biểu đồ và thống kê chính xác
  const [loading, setLoading] = useState(true); // Trạng thái màn hình chờ (Loading spinner)

  // 2. CÁC STATE PHÂN TRANG (PAGINATION)
  const [page, setPage] = useState(1);       // Đang ở trang số mấy
  const [limit, setLimit] = useState(10);    // Một trang hiển thị bao nhiêu dòng
  const [pagination, setPagination] = useState({
    total: 0,       // Tổng số bản ghi trong DB thỏa mãn điều kiện
    totalPages: 0,  // Tổng số trang
    page: 1,
    limit: 10,
  });

  // 3. STATE BỘ LỌC (FILTERS)
  const [filters, setFilters] = useState({
    sentiment: "", // Lọc theo cảm xúc: tích cực, tiêu cực, trung lập
    is_crisis: "", // Lọc theo trạng thái khủng hoảng: true/false
    address: ""    // Lọc theo chi nhánh cụ thể
  });

  // 4. LẤY DỮ LIỆU TỪ BACKEND (Chạy mỗi khi page, limit, hoặc filters thay đổi)
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true); // Bật hiệu ứng loading
        
        // CHUẨN HÓA DỮ LIỆU BỘ LỌC TRƯỚC KHI GỬI LÊN BACKEND
        const apiFilters = {
          // Chuyển sang chữ thường để khớp với MongoDB (tích cực, tiêu cực...)
          ...(filters.sentiment ? { sentiment: filters.sentiment.toLowerCase() } : {}),
          // Chuyển chuỗi "true"/"false" từ thẻ select thành kiểu Boolean thực sự
          ...(filters.is_crisis !== "" ? { is_crisis: filters.is_crisis === "true" } : {}),
          // Nếu có lọc địa chỉ thì truyền vào
          ...(filters.address ? { address: filters.address } : {})
        };

        // GỌI 2 API SONG SONG ĐỂ TỐI ƯU TỐC ĐỘ (Promise.all)
        const [resPaging, resFull] = await Promise.all([
          // API 1: Lấy dữ liệu 1 trang (VD: 10 bản ghi) kèm theo bộ lọc để hiển thị cho Bảng
          getHighlandReviews({
            page,
            limit,
            ...apiFilters 
          }),
          // API 2: Lấy lượng lớn dữ liệu (1000 bản ghi) để các Component Thống Kê & Biểu đồ tính toán chính xác
          getHighlandReviews({ 
            limit: 1000, 
            // Chỉ lọc theo địa chỉ để Stats/Biểu đồ luôn có đủ data 3 màu cảm xúc
            ...(filters.address ? { address: filters.address } : {})
          }) 
        ]);

        // Cập nhật State với dữ liệu lấy về
        setReviews(resPaging.items || []);
        setAllReviewsForFilter(resFull.items || resFull || []);
        
        // Cập nhật thông tin phân trang
        setPagination({
          total: resPaging.total || 0,
          totalPages: resPaging.totalPages || 0,
          page: resPaging.page || 1,
          limit: resPaging.limit || 10,
        });
      } catch (error) {
        console.error("Lỗi load dashboard:", error);
      } finally {
        setLoading(false); // Tắt hiệu ứng loading
      }
    };

    fetchDashboardData();
  }, [page, limit, filters]); // Hook này sẽ chạy lại khi 1 trong 3 biến này thay đổi

  // 5. TÍNH TOÁN CÁC CHỈ SỐ CHO COMPONENT (DASHBOARD STATS)
  // useMemo giúp ghi nhớ kết quả tính toán, chỉ tính lại khi 'allReviewsForFilter' thay đổi để tăng hiệu năng
  const stats = useMemo(() => {
    // Luôn ưu tiên tính trên tập data lớn (1000 mẫu) để các thẻ chỉ số khách quan nhất
    const targetData = allReviewsForFilter.length > 0 ? allReviewsForFilter : reviews;

    // Hàm tiện ích (Helper) để đếm số lượng theo cảm xúc
    const countBySentiment = (type) => 
      targetData.filter(item => (item.sentiment || "").toString().toLowerCase().trim() === type).length;

    // Đếm số lượng cụ thể
    const positiveCount = countBySentiment("tích cực");
    const neutralCount = countBySentiment("trung lập");
    const negativeCount = countBySentiment("tiêu cực");

    // Đếm số lượng ca khủng hoảng truyền thông
    const crisisCount = targetData.filter(item => 
      item.is_crisis === true || String(item.is_crisis).toLowerCase() === "true"
    ).length;

    // Tính toán Tỷ lệ phần trăm và Điểm số trung bình
    const total = targetData.length;
    const positiveRate = total > 0 ? ((positiveCount / total) * 100).toFixed(1) : 0;

    const avgRating = total > 0 
      ? (targetData.reduce((sum, item) => sum + (Number(item.rating) || 0), 0) / total).toFixed(1) 
      : 0;

    // Trả ra 1 Object chứa toàn bộ chỉ số để truyền (Props) cho Component con
    return {
      totalReviews: pagination.total,
      positiveCount, neutralCount, negativeCount, positiveRate, avgRating, crisisCount
    };
  }, [allReviewsForFilter, reviews, pagination.total]);
  // Hàm xử lý khi thay đổi chi nhánh ở file con
  const handleBranchChange = (newAddress) => {
    setPage(1); // Reset về trang 1 khi lọc chi nhánh mới
    setFilters(prev => ({ ...prev, address: newAddress }));
  };

  const handlePrevPage = () => page > 1 && setPage(p => p - 1);
  const handleNextPage = () => page < pagination.totalPages && setPage(p => p + 1);

  if (loading) return <div className="p-6 font-bold text-slate-400 dark:text-slate-500">ĐANG ĐỒNG BỘ HỆ THỐNG...</div>;

  return (
    <div className="space-y-6">
      <DashboardStats stats={stats} />

      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-sm transition-colors">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Bộ lọc:</span>
          <select 
            className="border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2 text-sm font-bold outline-none bg-white dark:bg-slate-700 dark:text-slate-200"
            value={filters.sentiment} 
            onChange={(e) => { setPage(1); setFilters(f => ({...f, sentiment: e.target.value})); }}
          >
            <option value="">Tất cả cảm xúc</option>
            <option value="Tích cực">Tích cực</option>
            <option value="Trung lập">Trung lập</option>
            <option value="Tiêu cực">Tiêu cực</option>
          </select>

          <select
            className="border border-slate-300 dark:border-slate-600 rounded-xl px-4 py-2 text-sm bg-white dark:bg-slate-700 dark:text-slate-200"
            value={filters.is_crisis}
            onChange={(e) => {
              setPage(1);
              setFilters((prev) => ({
                ...prev,
                is_crisis: e.target.value,
              }));
            }}
          >
            <option value="">Tất cả mức độ</option>
            <option value="true">Khủng hoảng</option>
            <option value="false">Không khủng hoảng</option>
          </select>

          <select
            className="border border-slate-300 dark:border-slate-600 rounded-xl px-4 py-2 text-sm bg-white dark:bg-slate-700 dark:text-slate-200"
            value={limit}
            onChange={(e) => {
              setPage(1);
              setLimit(Number(e.target.value));
            }}
          >
            <option value={10}>10 / trang</option>
            <option value={20}>20 / trang</option>
            <option value={50}>50 / trang</option>
          </select>
        </div>
      </div>
<DashboardCharts allData={allReviewsForFilter} stats={stats} />
      
      {/* TRUYỀN THÊM PROPS LỌC XUỐNG FILE CON */}
      <DashboardTable 
        reviews={reviews} 
        allData={allReviewsForFilter} 
        currentBranch={filters.address} 
        onBranchChange={handleBranchChange} 
      />

      <div className="mt-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-sm flex justify-between items-center transition-colors">
        <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">
          Trang {pagination.page} / {pagination.totalPages} — {pagination.total} Review
        </div>
        <div className="flex gap-2">
          <button onClick={handlePrevPage} disabled={page === 1} className="px-4 py-2 border border-slate-200 dark:border-slate-600 dark:text-slate-300 rounded-xl disabled:opacity-30">Trang trước</button>
          <button onClick={handleNextPage} disabled={page === pagination.totalPages} className="px-4 py-2 bg-[#B22830] text-white rounded-xl disabled:opacity-30 shadow-md">Trang sau</button>
        </div>
      </div>
    </div>
  );
}
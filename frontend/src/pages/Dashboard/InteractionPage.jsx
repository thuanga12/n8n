import React, { useEffect, useState } from "react";
import * as XLSX from 'xlsx'; // Thư viện dùng để xuất file Excel
import { getHighlandReviews, approveReviewReply, getAIAnalysis } from "../../api/reviewApi";
import { toast } from 'react-hot-toast'; // Thư viện hiển thị thông báo góc màn hình
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'; // Thư viện vẽ biểu đồ
import { useDarkMode } from '../../hooks/useDarkMode'; // Hook kiểm tra xem đang bật chế độ tối hay sáng

// ==========================================
// TRANG TƯƠNG TÁC (CRM - CUSTOMER RELATIONSHIP MANAGEMENT)
// Nơi Admin xem các đánh giá tiêu cực (1-2 sao), phân tích rủi ro, và duyệt câu trả lời nháp của AI
// ==========================================
const InteractionPage = () => {
  // 1. CÁC STATE QUẢN LÝ GIAO DIỆN VÀ DỮ LIỆU
  const [isProcessing, setIsProcessing] = useState(null); // Lưu ID của review đang được bấm "Duyệt" để hiện loading cho nút đó
  const [reviews, setReviews] = useState([]);             // Danh sách các đánh giá cần phản hồi
  const [loading, setLoading] = useState(true);           // Trạng thái loading toàn trang ban đầu
  const [stats, setStats] = useState({ churnRisk: 0, highRetention: 0 }); // Số liệu vẽ biểu đồ tỷ lệ rời bỏ/trung thành
  const [selectedBranch, setSelectedBranch] = useState("Tất cả"); // Bộ lọc theo chi nhánh
  const [selectedRating, setSelectedRating] = useState("Tất cả"); // Bộ lọc theo số sao
  const [aiStrategy, setAiStrategy] = useState(null);     // Dữ liệu "Hành động được đề xuất" lấy từ collection CRM của n8n
  const isDark = useDarkMode();                           // Kiểm tra Dark mode

  // Chạy 1 lần duy nhất khi mới mở trang để lấy dữ liệu
  useEffect(() => {
    loadReviews();
  }, []);

  // 2. HÀM TẢI DỮ LIỆU TỪ SERVER (Bao gồm cả Reviews và chiến lược CRM)
  const loadReviews = async () => {
    try {
      setLoading(true);
      
      // Gọi song song: 1 API lấy danh sách review, 1 API lấy phân tích CRM mới nhất từ DB
      const [reviewRes, aiRes] = await Promise.all([
        getHighlandReviews({ limit: 1000, page: 1 }), // Lấy tối đa 1000 bài để tìm bài chưa duyệt
        getAIAnalysis() // Lấy dữ liệu chiến lược xử lý khủng hoảng từ bảng quantrikhachhang
      ]);

      // Lọc ra các bài review CHƯA ĐƯỢC DUYỆT (reply_status !== 'approved')
      setReviews((reviewRes.items || []).filter(r => r.reply_status !== 'approved'));

      // Cập nhật thống kê thực tế cho biểu đồ PieChart
      setStats({ 
        churnRisk: reviewRes.stats?.churnRisk || 0, 
        highRetention: reviewRes.stats?.highRetention || 0 
      });

      // LẤY DỮ LIỆU THẬT: Map đúng các trường từ collection 'quantrikhachhang' vào state
      if (aiRes) {
       setAiStrategy(aiRes);
      }

      setLoading(false);
    } catch (err) {
      console.error("Lỗi đồng bộ dữ liệu thật:", err);
      toast.error("Không thể lấy dữ liệu phân tích mới nhất");
      setLoading(false);
    }
  };

  // 3. TẠO DANH SÁCH CHI NHÁNH ĐỂ LÀM BỘ LỌC (DROPDOWN)
  // Dùng Set để lọc ra các địa chỉ không bị trùng lặp
  const branches = [
    "Tất cả", 
    ...new Set(reviews.map(item => item.address || "Chưa xác định"))
  ];

  // 4. LỌC DỮ LIỆU HIỂN THỊ DỰA TRÊN 2 Ô SELECT (CHI NHÁNH VÀ SỐ SAO)
  const filteredReviews = reviews.filter(r => {
    // Nếu chọn "Tất cả" thì lấy, còn không thì phải khớp chuỗi address
    const branchMatch = selectedBranch === "Tất cả" || r.address === selectedBranch;

    // Ép kiểu về số (Number) để so sánh 1, 2, 3 sao chính xác
    const ratingMatch = selectedRating === "Tất cả" || Number(r.rating) === Number(selectedRating);
    
    return branchMatch && ratingMatch;
  });

  // 5. HÀM XỬ LÝ KHI ADMIN BẤM NÚT "DUYỆT & PHẢN HỒI"
  const handleApprove = async (id) => {
    // Lấy nội dung Admin đã chỉnh sửa trong ô textarea tương ứng với ID
    const textarea = document.getElementById(`reply-${id}`);
    const replyContent = textarea ? textarea.value : "";
    
    // Nếu bỏ trống thì báo lỗi không cho gửi
    if (!replyContent) {
      toast.error("Vui lòng nhập nội dung phản hồi!");
      return;
    }

    try {
      setIsProcessing(id); // Bật icon xoay vòng vòng cho riêng nút này
      // Gọi API cập nhật nội dung nháp thành nội dung chính thức và đóng case
      await approveReviewReply(id, replyContent);
      toast.success('Đã phê duyệt & cập nhật CRM!', {
        style: { background: '#B22830', color: '#fff', fontWeight: 'bold' },
        icon: '🚀'
      });
      // Gọi lại hàm tải dữ liệu để làm mới danh sách (bài đã duyệt sẽ biến mất)
      loadReviews();
    } catch (err) {
      toast.error('Có lỗi xảy ra, thử lại sau!');
    } finally {
      setIsProcessing(null); // Tắt hiệu ứng loading
    } 
  };

  // Xuat file excel
  const handleExportExcel = () => {
    toast.loading("Đang chuẩn bị file báo cáo...");
    const reportData = [
      { "DANH MỤC": "Nguy cơ rời bỏ (Churn Risk)", "SỐ LƯỢNG": stats.churnRisk },
      { "DANH MỤC": "Khách hàng trung thành (Retention)", "SỐ LƯỢNG": stats.highRetention },
      { "DANH MỤC": "Phản hồi đang chờ xử lý", "SỐ LƯỢNG": reviews.length },
      { "DANH MỤC": "Ngày xuất báo cáo", "SỐ LƯỢNG": new Date().toLocaleString() }
    ];
    const ws = XLSX.utils.json_to_sheet(reportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Báo cáo Highlands");
    XLSX.writeFile(wb, `Bao_Cao_CRM_${new Date().getTime()}.xlsx`);
    toast.dismiss();
    toast.success("Đã tải báo cáo Excel!");
  };

  // Dữ liệu cho biểu đồ
  const chartData = [
    { name: 'Nguy cơ rời bỏ', value: stats.churnRisk },
    { name: 'Khách hàng trung thành', value: stats.highRetention },
  ];
  const COLORS = ['#B22830', '#16a34a'];

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white dark:bg-slate-900 transition-colors">
      <div className="w-12 h-12 border-4 border-[#B22830] border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 text-[#B22830] font-bold">Đang đồng bộ dữ liệu Highlands...</p>
    </div>
  );

  return (
    <div className="p-6 bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors">
      {/* PHẦN BIỂU ĐỒ VÀ THỐNG KÊ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center justify-center min-h-[200px]">
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={chartData} innerRadius={45} outerRadius={60} paddingAngle={5} dataKey="value">
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '12px', 
                  border: 'none', 
                  boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                  backgroundColor: isDark ? '#1e293b' : '#fff',
                  color: isDark ? '#f1f5f9' : '#1e293b'
                }} 
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="ml-4">
            <p className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase">Tỷ lệ khách hàng</p>
            <p className="text-sm font-bold text-red-600 dark:text-red-400">● Churn: {stats.churnRisk}</p>
            <p className="text-sm font-bold text-green-600 dark:text-green-400">● Loyal: {stats.highRetention}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 border-l-4 border-red-600 p-6 rounded-xl shadow-sm flex flex-col justify-center hover:shadow-md transition-all">
          <h4 className="text-gray-500 dark:text-slate-400 font-bold uppercase text-[10px] tracking-wider">Churn Risk (Nguy cơ rời bỏ)</h4>
          <p className="text-4xl font-black text-red-600 dark:text-red-400 my-1">{stats.churnRisk}</p>
          <p className="text-[11px] text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-2 rounded">Ưu tiên xử lý khiếu nại & tặng voucher.</p>
        </div>
        
        <div className="bg-white dark:bg-slate-800 border-l-4 border-green-600 p-6 rounded-xl shadow-sm flex flex-col justify-center hover:shadow-md transition-all">
          <h4 className="text-gray-500 dark:text-slate-400 font-bold uppercase text-[10px] tracking-wider">Retention (Khách hàng trung thành)</h4>
          <p className="text-4xl font-black text-green-600 dark:text-green-400 my-1">{stats.highRetention}</p>
          <p className="text-[11px] text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 p-2 rounded">Duy trì tương tác & ưu đãi thẻ thành viên.</p>
        </div>
      </div>

      {/* --- PHẦN CHIẾN LƯỢC CRM TỪ AI THẬT --- */}
      {aiStrategy ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 animate-in fade-in duration-500">
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border-t-4 border-red-500 shadow-sm transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <span className="p-2 bg-red-100 dark:bg-red-900/40 rounded-lg text-xl">🎯</span>
              <div>
                <h5 className="text-red-900 dark:text-red-400 font-black uppercase text-[11px] tracking-widest">Chiến dịch giải cứu (Recovery)</h5>
                <p className="text-[10px] text-gray-500 dark:text-slate-400 font-bold italic">Lý do: {aiStrategy.churn_reason}</p>
              </div>
            </div>
            <div className="bg-red-50/50 dark:bg-slate-900/50 p-4 rounded-xl border border-red-100 dark:border-slate-700">
              <p className="text-gray-700 dark:text-slate-300 text-sm leading-relaxed font-semibold italic">"{aiStrategy.recovery_action}"</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border-t-4 border-green-500 shadow-sm transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <span className="p-2 bg-green-100 dark:bg-green-900/40 rounded-lg text-xl">💎</span>
              <div>
                <h5 className="text-green-900 dark:text-green-400 font-black uppercase text-[11px] tracking-widest">Chiến dịch trung thành (Retention)</h5>
                <p className="text-[10px] text-gray-500 dark:text-slate-400 font-bold italic">Động lực: {aiStrategy.loyalty_hook}</p>
              </div>
            </div>
            <div className="bg-green-50/50 dark:bg-slate-900/50 p-4 rounded-xl border border-green-100 dark:border-slate-700">
              <p className="text-gray-700 dark:text-slate-300 text-sm leading-relaxed font-semibold italic">"{aiStrategy.retention_action}"</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-8 p-4 bg-yellow-50 dark:bg-amber-900/20 border border-yellow-200 dark:border-amber-800 rounded-xl text-yellow-700 dark:text-amber-400 text-sm font-bold">
          ⚠️ Đang đợi AI phân tích dữ liệu mới nhất từ DB...
        </div>
      )}

      {/* THANH CÔNG CỤ: TIÊU ĐỀ + BỘ LỌC + NÚT BẤM */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-slate-100 flex items-center gap-3">
          <span className="bg-[#B22830] text-white px-3 py-1 rounded-lg shadow-lg">CRM</span> 
          Hộp thư ({filteredReviews.length})
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          {/* Lọc Sao */}
          <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg px-3 py-2 flex items-center gap-2 shadow-sm transition-colors">
            <span className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase italic">Đánh giá:</span>
            <select 
              value={selectedRating}
              onChange={(e) => setSelectedRating(e.target.value)}
              className="text-sm font-bold outline-none bg-transparent cursor-pointer text-yellow-600 dark:text-yellow-500"
            >
              <option value="Tất cả">Tất cả sao</option>
              <option value="5">5 ★★★★★</option>
              <option value="4">4 ★★★★</option>
              <option value="3">3 ★★★</option>
              <option value="2">2 ★★</option>
              <option value="1">1 ★</option>
            </select>
          </div>

          {/* Lọc Chi nhánh */}
          <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg px-3 py-2 flex items-center gap-2 shadow-sm transition-colors">
            <span className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase italic">Chi nhánh:</span>
            <select 
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="text-sm font-bold outline-none bg-transparent cursor-pointer text-slate-700 dark:text-slate-200 max-w-[150px]"
            >
              {branches.map(b => <option key={b} value={b} className="bg-white dark:bg-slate-800">{b}</option>)}
            </select>
          </div>
          
          <button 
            onClick={handleExportExcel}
            className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 px-4 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 font-bold text-sm transition-all shadow-sm flex items-center gap-2"
          >
            📊 Xuất Excel
          </button>

          <button 
            onClick={loadReviews} 
            className="bg-[#B22830] text-white px-4 py-2 rounded-lg hover:bg-red-800 font-bold text-sm transition-all shadow-sm flex items-center gap-2 shadow-red-100 dark:shadow-none"
          >
            🔄 Làm mới
          </button>
        </div>
      </div>
      
      <div className="grid gap-6">
        {filteredReviews.length === 0 ? (
          <div className="text-center py-24 bg-white dark:bg-slate-800 rounded-2xl border-2 border-dashed border-gray-200 dark:border-slate-700 transition-colors">
            <div className="text-5xl mb-4">📩</div>
            <p className="text-gray-400 dark:text-slate-500 text-lg font-medium">Không tìm thấy phản hồi nào khớp với bộ lọc.</p>
          </div>
        ) : (
          filteredReviews.map((item) => (
            <div key={item._id} className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 hover:scale-[1.01] transition-all duration-300">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-full flex items-center justify-center font-bold text-lg border border-red-100 dark:border-red-900/40 shadow-inner">
                    {item.author ? item.author.charAt(0) : "K"}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
                      {item.author || "Khách hàng ẩn danh"}
                      {Number(item.rating) <= 2 && (
                        <span className="text-[9px] bg-red-600 text-white px-2 py-1 rounded-md uppercase font-black">Cảnh báo rủi ro</span>
                      )}
                    </h3>
                    <p className="text-[10px] text-gray-500 dark:text-slate-400 font-medium italic transition-colors">
                      📍 {item.address || "Highlands Coffee"} • {item.published_at || "Vừa xong"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-yellow-50 dark:bg-amber-900/20 px-3 py-1 rounded-full border border-yellow-100 dark:border-amber-800/40 shadow-sm transition-colors">
                  <span className="text-yellow-700 dark:text-amber-500 font-black">{item.rating}</span>
                  <span className="text-yellow-500 text-sm">★</span>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-xl mb-6 border-l-4 border-slate-300 dark:border-slate-600 relative shadow-inner transition-colors">
                <div className="absolute -top-3 left-4 bg-white dark:bg-slate-800 px-2 text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest border border-gray-100 dark:border-slate-700 rounded">Nội dung review</div>
                <p className="text-gray-700 dark:text-slate-300 italic text-sm leading-relaxed">"{item.review_text}"</p>
              </div>

              <div className="mt-4">
                <div className="flex justify-between items-center mb-3">
                  <label className="text-[10px] font-black text-gray-500 dark:text-slate-400 uppercase tracking-widest">AI Gợi ý phản hồi:</label>
                  <span className="text-[9px] bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded font-bold uppercase animate-pulse transition-colors">
                    Đã bật AI
                  </span>
                </div>
                
                <textarea
                  id={`reply-${item._id}`}
                  className="w-full p-4 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-red-500 outline-none text-sm leading-relaxed shadow-inner hover:border-gray-300 dark:hover:border-slate-600 transition-all dark:text-slate-200"
                  rows="3"
                  defaultValue={item.Draft_Reply || `Chào bạn ${item.author}, Highlands Coffee xin ghi nhận...`}
                ></textarea>
              </div>

              <div className="mt-6 flex justify-end items-center gap-4 pt-4 border-t border-gray-50 dark:border-slate-700 transition-colors">
                <button className="text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 text-[10px] font-bold uppercase tracking-widest transition-colors">Hủy bỏ</button>
                <button
                  onClick={() => handleApprove(item._id)}
                  disabled={isProcessing === item._id}
                  className="bg-[#B22830] text-white px-10 py-3 rounded-xl font-black hover:bg-red-800 transition-all active:scale-95 shadow-lg shadow-red-100 dark:shadow-none uppercase text-[10px] tracking-widest disabled:opacity-50"
                >
                  {isProcessing === item._id ? "Đang xử lý..." : "Phê duyệt & Gửi"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default InteractionPage;
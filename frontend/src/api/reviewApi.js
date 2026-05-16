import axiosClient from "./axios";

// ==========================================
// CÁC HÀM GỌI API CHO ĐÁNH GIÁ (REVIEW API)
// ==========================================

// 1. Lấy dữ liệu review của Highlands Coffee từ bảng 'reviewshighland'
// Có hỗ trợ phân trang, lọc theo cảm xúc, chi nhánh...
export const getHighlandReviews = async (params = {}) => {
  const res = await axiosClient.get("/reviews/highland", { params }); 
  return res.data;
};

// 2. Lấy chiến lược CRM do AI đề xuất từ bảng 'quantrikhachhang'
// Dữ liệu này dùng để hiển thị "AI Strategy Advice" (Lời khuyên chiến lược)
export const getCrmStrategy = async (params = {}) => {
  const res = await axiosClient.get("/crm/strategy", { params }); 
  return res.data;
};

// 3. Lấy báo cáo sức khỏe thương hiệu hằng ngày từ bảng 'daily_reports'
// Cung cấp các chỉ số như Brand Health, Hot Keywords, Trend Forecast
export const getDailyReports = async (params = {}) => {
  const res = await axiosClient.get("/crm/daily-reports", { params }); 
  return res.data;
};

// 4. Phê duyệt và cập nhật nội dung phản hồi đánh giá
// Dùng khi Manager xác nhận câu trả lời AI và muốn lưu lại
export const approveReviewReply = async (id, finalReply) => {
  const res = await axiosClient.patch(`/crm/approve-reply/${id}`, {
    final_reply: finalReply,
  });
  return res.data;
};

// 5. Lấy toàn bộ danh sách review tổng hợp (nếu có dùng cho trang khác)
export const getAllReviews = async (params = {}) => {
  const res = await axiosClient.get("/reviews", { params }); 
  return res.data;
};

// 6. Hàm lấy phân tích chiến lược (Dùng chung với getCrmStrategy)
export const getAIAnalysis = async () => {
  try {
    const response = await axiosClient.get('/crm/strategy'); 
    return response.data; 
  } catch (error) {
    console.error("Lỗi gọi API AI Analysis:", error);
    return null;
  }
};

// 7. Lấy danh sách chi nhánh (Places) từ DB n8n
export const getPlaces = async () => {
  try {
    const response = await axiosClient.get('/places');
    return response.data;
  } catch (error) {
    console.error("Lỗi lấy danh sách chi nhánh:", error);
    return [];
  }
};
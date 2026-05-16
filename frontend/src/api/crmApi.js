import axios from './axios'; // Sử dụng instance axios chung của nhóm, đã cài đặt sẵn Base URL

// ==========================================
// CÁC HÀM GỌI API CHO TRANG TƯƠNG TÁC (CRM)
// ==========================================

// Hàm gọi API lấy dữ liệu chiến lược chăm sóc khách hàng mới nhất (GET)
export const getCRMStrategy = () => axios.get('/api/crm/strategy');

// Hàm gọi API duyệt phản hồi (PATCH)
// Gửi lên ID của bài đánh giá và nội dung phản hồi cuối cùng (final_reply) do Admin nhập
export const approveReply = (id, final_reply) => axios.patch(`/api/crm/approve-reply/${id}`, { final_reply });
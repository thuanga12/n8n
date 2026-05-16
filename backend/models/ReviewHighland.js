import mongoose from "mongoose";

// Định nghĩa cấu trúc (Schema) lưu trữ các đánh giá cụ thể của thương hiệu Highlands Coffee
const reviewSchema = new mongoose.Schema(
  {
    review_id: String,       // ID gốc của đánh giá (từ Google Maps, Facebook...)
    place_id: String,        // Mã định danh của địa điểm (chi nhánh) trên bản đồ
    title: String,           // Tiêu đề của review (nếu có)
    address: String,         // Địa chỉ chi nhánh Highlands Coffee bị đánh giá
    author: String,          // Tên người đánh giá (khách hàng)
    rating: Number,          // Điểm số (1 đến 5 sao)
    review_text: String,     // Nội dung chi tiết của bình luận
    sentiment: String,       // Nhãn cảm xúc do AI phân loại (tích cực, tiêu cực, trung lập)
    category: String,        // Nhóm chủ đề (dịch vụ, sản phẩm, không gian...)
    crisis_score: Number,    // Điểm rủi ro khủng hoảng do AI chấm (càng cao càng nguy hiểm)
    is_crisis: Boolean,      // Cờ đánh dấu đây có phải là bình luận khủng hoảng cần xử lý gấp không
    draft_reply: String,     // Câu trả lời nháp do AI đề xuất để nhân viên dùng phản hồi
    reply_status: String,    // Trạng thái phản hồi (đã trả lời, đang chờ duyệt...)
    resolved: Boolean,       // Cờ đánh dấu khiếu nại đã được xử lý xong chưa
    source: String,          // Nguồn lấy review (Google, Tiktok, Facebook...)
  },
  { timestamps: true }       // Tự động thêm trường createdAt và updatedAt khi tạo/sửa record
);

// Xuất model để sử dụng ở các controller.
// Đối số thứ 3 ('reviewshighland') là tên chính xác của collection trong MongoDB để tránh Mongoose tự động thêm 's'.
export default mongoose.model(
  "ReviewHighland",
  reviewSchema,
  "reviewshighland"
);
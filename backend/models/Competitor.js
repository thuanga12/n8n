import mongoose from "mongoose";

// ==========================================
// ĐỊNH NGHĨA SCHEMA PHÂN TÍCH ĐỐI THỦ (COMPETITOR)
// Dùng để lưu trữ kết quả so sánh Highlands với các đối thủ (Phúc Long, Katinat...)
// Dữ liệu này thường được tổng hợp và đẩy vào từ n8n/AI
// ==========================================
const competitorSchema = new mongoose.Schema(
  {
    report_date: String,         // Ngày tạo báo cáo so sánh
    brand_name: String,          // Tên thương hiệu (VD: Highlands, Phúc Long, Katinat)
    total_reviews: Number,       // Tổng số lượng đánh giá thu thập được
    positive_rate: Number,       // Tỷ lệ phản hồi tích cực (0-1)
    negative_rate: Number,       // Tỷ lệ phản hồi tiêu cực (0-1)
    service_score: Number,       // Điểm đánh giá dịch vụ (thang điểm 10)
    product_score: Number,       // Điểm đánh giá chất lượng sản phẩm (thang điểm 10)
    vibe_score: Number,          // Điểm đánh giá không gian/không khí (thang điểm 10)
    new_launch: String,          // Thông tin về các sản phẩm/dịch vụ mới ra mắt
    key_strengths: String,       // Các điểm mạnh cốt lõi của thương hiệu này
    customer_painpoints: String, // Những điểm khách hàng chưa hài lòng (nỗi đau của khách)
    vs_highlands: String,        // So sánh trực tiếp với Highlands Coffee
    strategic_advice: String,    // Lời khuyên chiến lược từ AI
    action_items: String         // Các hành động cụ thể cần thực hiện
  },
  { 
    timestamps: true,            // Tự động tạo createdAt và updatedAt
    // Ép buộc dùng collection tên là 'sosanh' trong MongoDB để khớp với dữ liệu n8n đẩy vào
    collection: 'sosanh' 
  }
);

export default mongoose.model("Competitor", competitorSchema);
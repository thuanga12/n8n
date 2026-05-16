import mongoose from "mongoose";

// ==========================================
// ĐỊNH NGHĨA SCHEMA QUẢN TRỊ QUAN HỆ KHÁCH HÀNG (CRM)
// Dùng để lưu trữ báo cáo rủi ro rời bỏ và đề xuất giữ chân do AI (n8n) tạo ra
// ==========================================
const crmSchema = new mongoose.Schema(
  {
    branch_name: { type: String },         // Tên chi nhánh bị đánh giá (VD: Highlands Bạch Đằng)
    report_month: { type: String },        // Tháng báo cáo (VD: 05-2026)
    churn_risk_rate: { type: String },     // Tỷ lệ rủi ro rời bỏ (VD: 15%) - Tính bằng số review 1-2 sao / tổng số
    churn_reason: { type: String },        // Nguyên nhân chính khiến khách hàng rời bỏ (do AI tổng hợp từ review tiêu cực)
    customer_segment: { type: String },    // Phân khúc khách hàng bị ảnh hưởng (Sinh viên, Dân văn phòng...)
    loyalty_hook: { type: String },        // Yếu tố/Điểm sáng có thể dùng để níu kéo khách hàng ở lại
    retention_action: { type: String, default: "Chưa có đề xuất" }, // Hành động/Chiến dịch đề xuất để giữ chân khách hàng hiện tại
    recovery_action: { type: String, default: "Chưa có đề xuất" },  // Chiến dịch giải cứu/Kéo lại khách hàng đã rời bỏ
  },
  { 
    // Ép buộc Model này đọc đúng dữ liệu từ collection 'quantrikhachhang' mà node n8n đã tạo ra tự động
    // Nếu không có dòng này, Mongoose sẽ tự tạo collection tên là 'crms'
    collection: 'quantrikhachhang', 
    timestamps: true // Tự động có createdAt, updatedAt
  }
);

export default mongoose.model("CRM", crmSchema);
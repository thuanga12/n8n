const mongoose = require('mongoose');

// ==========================================
// SCHEMA SO SÁNH (SOSANH)
// (Phiên bản CommonJS - Dùng cho các module cũ)
// Giống với Competitor.js, dùng để lưu trữ dữ liệu so sánh thương hiệu
// ==========================================
const sosanhSchema = new mongoose.Schema({
  report_date: { type: String, required: true }, // Ngày báo cáo (Định dạng: YYYY-MM-DD)
  brand_name: { type: String, required: true },   // Tên thương hiệu
  total_reviews: { type: Number, default: 0 },    // Tổng số review
  positive_rate: { type: Number, default: 0 },    // Tỷ lệ tích cực
  negative_rate: { type: Number, default: 0 },    // Tỷ lệ tiêu cực
  service_score: { type: Number, default: 0 },    // Điểm dịch vụ
  product_score: { type: Number, default: 0 },    // Điểm sản phẩm
  vibe_score: { type: Number, default: 0 },       // Điểm không gian
  new_launch: { type: String },                   // Sản phẩm mới
  key_strengths: { type: String },                // Điểm mạnh
  customer_painpoints: { type: String },          // Điểm yếu/Khiếu nại khách hàng
  vs_highlands: { type: String },                 // So sánh với Highlands
  strategic_advice: { type: String },             // Tư vấn chiến lược từ AI
  action_items: { type: String }                  // Các việc cần làm ngay
}, { 
  timestamps: true, // Tự động tạo createdAt, updatedAt
  collection: 'sosanh' // Chỉ định rõ collection 'sosanh' trong MongoDB
});

module.exports = mongoose.model('Sosanh', sosanhSchema, 'sosanh');
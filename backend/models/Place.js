import mongoose from "mongoose";

// ==========================================
// SCHEMA ĐỊA ĐIỂM / CHI NHÁNH (PLACE)
// Lưu trữ thông tin về các cửa hàng Highlands Coffee trên Google Maps
// Dữ liệu này được n8n cào về và đẩy vào collection "places"
// ==========================================
const placeSchema = new mongoose.Schema(
  {
    place_id: String,      // ID duy nhất của địa điểm trên Google
    data_id: String,       // ID dữ liệu nội bộ từ công cụ cào
    title: String,         // Tên chi nhánh (VD: Highlands Coffee Hàm Nghi)
    address: String,       // Địa chỉ đầy đủ của chi nhánh
    gps: String,           // Chuỗi tọa độ GPS (VD: "10.7712,106.6983")
    rating: Number,        // Điểm đánh giá trung bình hiện tại trên Google
    reviews_count: Number, // Tổng số lượng đánh giá trên Google
    source: String,        // Nguồn dữ liệu (thường là 'Google Maps')
    updated_at: String     // Thời điểm dữ liệu được cập nhật cuối cùng (từ n8n)
  },
  { 
    // Tắt timestamps mặc định vì n8n đã cung cấp trường updated_at riêng
    timestamps: false 
  }
);

// Mongoose tự động ánh xạ model này vào collection "places" trong database
export default mongoose.model("Place", placeSchema, "places");
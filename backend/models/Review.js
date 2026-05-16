import mongoose from "mongoose";

// Định nghĩa cấu trúc (Schema) lưu trữ các đánh giá chung (bao gồm cả đối thủ cạnh tranh)
const reviewSchema = new mongoose.Schema(
  {
    review_id: { type: String, unique: true }, // ID duy nhất của review, tránh lưu trùng lặp khi cào dữ liệu từ n8n
    place_id: String,                          // ID định danh chi nhánh trên Google Maps
    title: String,                             // Tiêu đề đánh giá (Khớp với trường 'title' trong node Data_Transformation của n8n)
    address: String,                           // Địa chỉ chi tiết nơi bị review
    author: String,                            // Tên tài khoản để lại đánh giá
    rating: Number,                            // Điểm rating (1-5)
    review_text: String,                       // Nội dung văn bản của đánh giá
    sentiment: String,                         // Nhãn phân tích cảm xúc (tích cực/tiêu cực) từ AI
    category: String,                          // Phân loại chủ đề phàn nàn/khen ngợi
    crisis_score: Number,                      // Điểm rủi ro khủng hoảng truyền thông
    is_crisis: { type: Boolean, default: false }, // Mặc định không phải khủng hoảng, nếu điểm cao sẽ được AI bật lên true
    draft_reply: { type: String, default: "" },   // Câu trả lời tự động do AI soạn thảo (sẵn sàng chờ duyệt ở trang InteractionPage)
    reply_status: { type: String, default: "pending" }, // Trạng thái phản hồi (pending = chờ duyệt, approved = đã duyệt)
    resolved: { type: Boolean, default: false },        // Tình trạng xử lý (đã đóng case chưa)
    source: { type: String, default: "google_maps" }    // Nguồn đánh giá, mặc định là google_maps
  },
  { timestamps: true } // Mongoose sẽ tự động lưu thời gian tạo (createdAt) và cập nhật (updatedAt)
);

// Bảng này sẽ được đặt tên là 'reviews' trong database
export default mongoose.model("Review", reviewSchema);
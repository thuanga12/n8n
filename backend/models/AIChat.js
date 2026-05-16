import mongoose from "mongoose";

// ==========================================
// SCHEMA LƯU TRỮ LỊCH SỬ CHAT VỚI AI (AICHAT)
// Dùng để lưu lại các đoạn đối thoại giữa người dùng và trợ lý ảo Gemini
// ==========================================
const AIChatSchema = new mongoose.Schema({
  // ID của người dùng sở hữu cuộc hội thoại này (Liên kết với bảng User)
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  // Mảng chứa các tin nhắn trong cuộc hội thoại
  messages: [
    {
      // Vai trò: 'user' (người dùng hỏi) hoặc 'assistant' (AI trả lời)
      role: { type: String, enum: ["user", "assistant"], required: true },
      // Nội dung tin nhắn
      content: { type: String, required: true },
      // Thời điểm gửi tin nhắn
      timestamp: { type: Date, default: Date.now },
    },
  ],
  // Thời điểm tương tác cuối cùng để sắp xếp danh sách chat
  lastInteraction: {
    type: Date,
    default: Date.now,
  },
}, { 
  timestamps: true // Tự động tạo createdAt và updatedAt cho toàn bộ cuộc hội thoại
});

export default mongoose.model("AIChat", AIChatSchema);

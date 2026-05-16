import axiosClient from "./axios";

// ==========================================
// CÁC HÀM GỌI API CHO TRỢ LÝ AI (AI API)
// ==========================================

// Gửi tin nhắn mới lên Server để AI trả lời
// @param message: Nội dung câu hỏi
// @param history: Mảng chứa lịch sử các câu hỏi/trả lời trước đó (Context)
export const askAIConsultant = async (message, history = []) => {
  try {
    const res = await axiosClient.post("/ai/chat", { message, history });
    return res.data;
  } catch (error) {
    console.error("Lỗi gọi API AI Consultant:", error);
    throw error;
  }
};

// Lấy lại toàn bộ lịch sử trò chuyện đã lưu trong DB
export const getAIChatHistory = async () => {
  try {
    const res = await axiosClient.get("/ai/history");
    return res.data;
  } catch (error) {
    console.error("Lỗi lấy lịch sử chat:", error);
    throw error;
  }
};

// Yêu cầu xóa sạch lịch sử trò chuyện trên Server
export const clearAIChatHistory = async () => {
  try {
    const res = await axiosClient.delete("/ai/history");
    return res.data;
  } catch (error) {
    console.error("Lỗi xóa lịch sử chat:", error);
    throw error;
  }
};

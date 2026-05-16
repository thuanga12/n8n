import Review from "../models/Review.js";

// ==========================================
// 1. LẤY THỐNG KÊ TỔNG HỢP (GET STATISTICS)
// ==========================================
// API này tính toán các con số tổng quát để hiển thị trên Dashboard chính
export const getStatistics = async (req, res) => {
  try {
    // Đếm tổng số bài đánh giá trong toàn bộ hệ thống
    const total_reviews = await Review.countDocuments();
    
    // Đếm số lượng theo từng loại cảm xúc (Sentiment)
    const positive = await Review.countDocuments({ sentiment: "Tích cực" });
    const neutral = await Review.countDocuments({ sentiment: "Trung lập" });
    const negative = await Review.countDocuments({ sentiment: "Tiêu cực" });
    
    // Đếm số lượng các vụ việc đang ở trạng thái "khủng hoảng" (Crisis)
    const crisis = await Review.countDocuments({ is_crisis: true });

    // Trả về một object chứa toàn bộ các con số thống kê
    res.json({
      total_reviews,
      positive,
      neutral,
      negative,
      crisis,
    });
  } catch (error) {
    // Trả về lỗi 500 nếu có vấn đề khi truy vấn Database
    res.status(500).json({ message: error.message });
  }
};
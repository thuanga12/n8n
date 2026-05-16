import Competitor from "../models/Competitor.js";

// ==========================================
// 1. LẤY DANH SÁCH ĐỐI THỦ CẠNH TRANH
// ==========================================
// API này trả về điểm số và phân tích so sánh giữa Highlands và các đối thủ (Phúc Long, Katinat...)
export const getCompetitors = async (req, res) => {
  try {
    // Lấy tất cả dữ liệu từ collection 'sosanh', sắp xếp theo ngày báo cáo (mới nhất lên đầu)
    const competitors = await Competitor.find().sort({ report_date: -1 });
    
    // Nếu trong DB chưa có dữ liệu nào thì báo lỗi 404
    if (!competitors || competitors.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy dữ liệu đối thủ" });
    }

    // Trả về mảng chứa thông tin các đối thủ cho Frontend (AnalysisPage)
    res.status(200).json(competitors);
  } catch (error) {
    // Xử lý lỗi nếu kết nối DB thất bại hoặc câu query bị sai
    res.status(500).json({ 
      message: "Lỗi server khi lấy dữ liệu đối thủ", 
      error: error.message 
    });
  }
};
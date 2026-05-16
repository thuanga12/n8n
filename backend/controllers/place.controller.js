import Place from "../models/Place.js";

// ==========================================
// 1. LẤY DANH SÁCH CHI NHÁNH (PLACES)
// ==========================================
export const getPlaces = async (req, res) => {
  try {
    // Lấy tất cả địa điểm từ bảng 'place'
    const places = await Place.find();
    
    // Luôn trả về 200, nếu không có dữ liệu thì trả về mảng rỗng []
    res.status(200).json(places || []);
  } catch (error) {
    res.status(500).json({ 
      message: "Lỗi server khi lấy dữ liệu chi nhánh", 
      error: error.message 
    });
  }
};

import ReviewHighland from "../models/ReviewHighland.js";

// ==========================================
// 1. LẤY DANH SÁCH & THỐNG KÊ REVIEW HIGHLANDS
// ==========================================
export const getHighlandReviews = async (req, res) => {
  try {
    // 1. Lấy các tham số phân trang và lọc (filter) từ URL (req.query)
    const { page = 1, limit = 10, sentiment, category, is_crisis, address } = req.query;

    // 2. Khởi tạo object query để tìm kiếm trong MongoDB
    let query = {};
    if (sentiment) query.sentiment = sentiment; // Lọc theo cảm xúc (Tích cực/Tiêu cực)
    if (category) query.category = category;    // Lọc theo danh mục (Dịch vụ/Sản phẩm...)
    
    // Nếu có truyền biến is_crisis lên thì ép kiểu chuỗi 'true' thành boolean true
    if (is_crisis !== undefined && is_crisis !== '') {
      query.is_crisis = is_crisis === 'true'; 
    }

    // Lọc theo chi nhánh cụ thể (Ví dụ: "Bạch Đằng, Hải Châu")
    if (address && address !== "" && address !== "Tất cả") {
      query.address = address; 
    }

    // 3. Thực hiện song song 3 câu truy vấn Database để tối ưu tốc độ (Promise.all)
    const [stats, items, total] = await Promise.all([
      // Truy vấn 1: Chạy aggregation (nhóm dữ liệu) để thống kê sơ bộ rủi ro rời bỏ và khách hàng trung thành
      ReviewHighland.aggregate([
        {
          $facet: { // $facet cho phép chạy nhiều luồng thống kê cùng 1 lúc
            churnRisk: [
              { $match: { rating: { $lte: 2 } } }, // Churn Risk: Đánh giá <= 2 sao
              { $count: "count" }                  // Đếm tổng số
            ],
            highRetention: [
              { $match: { rating: { $gte: 4 } } }, // Khách hàng trung thành: Đánh giá >= 4 sao
              { $count: "count" }                  // Đếm tổng số
            ]
          }
        }
      ]),
      // Truy vấn 2: Lấy danh sách review TRANG HIỆN TẠI có áp dụng bộ lọc (query)
      ReviewHighland.find(query)
        .sort({ createdAt: -1 }) // Sắp xếp mới nhất đưa lên đầu
        .skip((Number(page) - 1) * Number(limit)) // Bỏ qua các bản ghi của trang trước (phân trang)
        .limit(Number(limit)), // Giới hạn số lượng lấy ra mỗi trang (VD: 10)
      
      // Truy vấn 3: Đếm tổng số bản ghi thỏa mãn bộ lọc để Frontend làm nút bấm phân trang (1, 2, 3...)
      ReviewHighland.countDocuments(query)
    ]);

    // Trích xuất số liệu thống kê từ mảng trả về (vì $facet trả về mảng object)
    const churnRiskCount = stats[0].churnRisk[0]?.count || 0;
    const highRetentionCount = stats[0].highRetention[0]?.count || 0;

    // Trả kết quả về cho Frontend
    res.json({
      items,       // Danh sách review
      total,       // Tổng số lượng
      stats: {
        churnRisk: churnRiskCount,
        highRetention: highRetentionCount
      },
      page: Number(page), // Trang hiện tại
      limit: Number(limit), // Số lượng/trang
      totalPages: Math.ceil(total / Number(limit)), // Tổng số trang
    });
  } catch (error) {
    console.error("Highland error:", error);
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 2. XÓA REVIEW (Dành cho Admin)
// ==========================================
export const deleteReview = async (req, res) => {
  try {
    const { id } = req.params; // Lấy ID của review trên URL
    // Tìm và xóa trong bảng ReviewHighland
    const deletedReview = await ReviewHighland.findByIdAndDelete(id);

    if (!deletedReview) {
      return res.status(404).json({ message: "Không tìm thấy review để xóa" });
    }

    res.json({ message: "Đã xóa review thành công!" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
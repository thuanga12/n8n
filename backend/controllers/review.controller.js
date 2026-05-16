import Review from "../models/Review.js";

// ==========================================
// 1. LẤY DANH SÁCH REVIEW (CÓ BỘ LỌC VÀ PHÂN TRANG)
// ==========================================
// Dùng để đổ dữ liệu ra DashboardPage và DashboardTable
export const getReviews = async (req, res) => {
  try {
    // 1. Lấy tham số truy vấn từ URL gửi lên (req.query)
    const { sentiment, is_crisis, address, page = 1, limit = 10 } = req.query;

    const query = {};
    
    // Nếu có chọn cảm xúc (Ví dụ: "tiêu cực")
    if (sentiment) query.sentiment = sentiment;
    
    // Lọc các review đang bị đánh dấu là "khủng hoảng truyền thông"
    if (is_crisis !== undefined && is_crisis !== "") {
      query.is_crisis = is_crisis === "true";
    }

    // Lọc theo địa chỉ chi nhánh (Nếu có chọn và không phải "Tất cả")
    if (address && address !== "" && address !== "Tất cả") {
      query.address = address; 
    }

    // Tính toán số lượng bản ghi cần bỏ qua để đến trang tiếp theo
    const skip = (Number(page) - 1) * Number(limit);

    // 2. Chạy câu lệnh Query MongoDB để lấy dữ liệu
    const items = await Review.find(query)
      .sort({ published_at: -1 }) // Sắp xếp giảm dần theo thời gian (mới nhất lên trước)
      .skip(skip)                 // Bỏ qua N bản ghi của các trang trước
      .limit(Number(limit));      // Chỉ lấy số lượng bản ghi bằng với 'limit' (Ví dụ: 10)

    // Đếm tổng số review thỏa mãn điều kiện để UI tính ra số trang
    const total = await Review.countDocuments(query);

    // Trả dữ liệu về Frontend
    res.json({
      items,      // Mảng chứa các bài review
      total,      // Tổng số
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit) // Công thức tính tổng số trang
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 2. LẤY CHI TIẾT 1 REVIEW DỰA THEO ID
// ==========================================
export const getReviewById = async (req, res) => {
  try {
    const item = await Review.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Review not found" });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 3. CẬP NHẬT TRẠNG THÁI & NỘI DUNG PHẢN HỒI (DÀNH CHO CRM)
// ==========================================
// Khi nhân viên sửa câu trả lời nháp do AI cung cấp
export const updateReply = async (req, res) => {
  try {
    const { draft_reply, reply_status } = req.body;

    const updated = await Review.findByIdAndUpdate(
      req.params.id,
      { draft_reply, reply_status },
      { new: true } // Trả về object sau khi đã sửa xong
    );

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 4. ĐÁNH DẤU CASE ĐÃ ĐƯỢC GIẢI QUYẾT XONG
// ==========================================
// Dùng khi khách hàng đã hài lòng, đóng quy trình xử lý
export const resolveReview = async (req, res) => {
  try {
    const updated = await Review.findByIdAndUpdate(
      req.params.id,
      { resolved: true },
      { new: true }
    );

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
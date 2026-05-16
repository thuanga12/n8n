import ReviewHighland from "../models/ReviewHighland.js"; 
import CRM from "../models/CRM.js";

// ==========================================
// 1. PHÊ DUYỆT PHẢN HỒI (Dùng cho InteractionPage)
// ==========================================
// Admin xem câu trả lời nháp do AI soạn, sửa lại nếu cần, rồi bấm "Duyệt"
export const approveReviewReply = async (req, res) => {
  const { id } = req.params;           // ID của review cần duyệt
  const { final_reply } = req.body;    // Nội dung câu trả lời cuối cùng sau khi Admin đã chỉnh sửa

  try {
    // Tìm review theo ID và cập nhật nội dung phản hồi, trạng thái thành 'approved' (đã duyệt), và đánh dấu 'resolved' (đã xử lý xong)
    const updatedReview = await ReviewHighland.findByIdAndUpdate(
      id,
      { 
        draft_reply: final_reply, 
        reply_status: "approved", 
        resolved: true 
      },
      { returnDocument: 'after' } // Trả về object chứa thông tin review SAU khi đã cập nhật
    );
    
    if (!updatedReview) {
      return res.status(404).json({ message: "Không tìm thấy bản ghi!" });
    }
    
    res.status(200).json({ message: "Đã duyệt thành công!", data: updatedReview });
  } catch (error) {
    // Log lỗi ra màn hình console của Server để tiện debug
    console.error("Lỗi tại approveReviewReply:", error.message); 
    res.status(500).json({ message: "Lỗi Server", error: error.message });
  }
};

// ==========================================
// 2. LẤY CHIẾN LƯỢC CRM MỚI NHẤT (Cho phần "Hành động được đề xuất")
// ==========================================
// Node n8n cứ mỗi tháng (hoặc định kỳ) sẽ phân tích toàn bộ review tiêu cực và đưa ra 1 bản báo cáo chiến lược chung
export const getCRMStrategy = async (req, res) => {
  try {
    // Lấy bản ghi CRM mới nhất (sort theo _id giảm dần). 
    // lean() giúp tăng tốc độ đọc do không cần chuyển thành Mongoose Document đầy đủ.
    // maxTimeMS(5000) chống treo server, nếu DB quá tải 5s không trả về sẽ báo lỗi thay vì treo.
    const strategy = await CRM.findOne().sort({ _id: -1 }).lean().maxTimeMS(5000);

    // Nếu Node n8n chưa chạy lần nào, DB trống -> Trả về data mặc định
    if (!strategy) {
      return res.status(200).json({
        churn_reason: "Chưa có dữ liệu",
        recovery_action: "N/A",
        loyalty_hook: "N/A",
        retention_action: "N/A",
        churn_risk_rate: "0%"
      });
    }

    res.status(200).json(strategy);
  } catch (error) {
    console.error("Lỗi Backend CRM:", error.message);
    res.status(500).json({ message: "Lỗi kết nối Database", detail: error.message });
  }
};

// ==========================================
// 3. LẤY TOÀN BỘ BÁO CÁO CRM LỊCH SỬ
// ==========================================
// Dùng cho trang Báo Cáo (ReportPage) nếu Admin muốn xem chiến lược CRM của các tháng trước theo từng chi nhánh
export const getCRMReports = async (req, res) => {
  try {
    const { month, branch } = req.query; // Nhận bộ lọc từ URL

    const filter = {};

    // Lọc theo tháng nếu có (VD: "05-2026")
    if (month && month !== "all") {
      filter.report_month = month;
    }

    // Lọc theo tên chi nhánh
    if (branch && branch !== "all") {
      filter.branch_name = branch;
    }

    // Tìm kiếm trong MongoDB
    const reports = await CRM.find(filter)
      .sort({ report_month: -1, branch_name: 1 }) // Sắp xếp tháng mới nhất lên trước, sau đó xếp chữ cái theo tên chi nhánh
      .lean()
      .maxTimeMS(5000);

    res.status(200).json({
      success: true,
      data: reports,
    });
  } catch (error) {
    console.error("Lỗi lấy dữ liệu báo cáo CRM:", error.message);
    res.status(500).json({
      success: false,
      message: "Lỗi lấy dữ liệu báo cáo CRM",
      detail: error.message,
    });
  }
};
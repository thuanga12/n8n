import express from "express";
import {
  approveReviewReply,
  getCRMStrategy,
  getCRMReports,
} from "../controllers/crm.controller.js";

const router = express.Router();

// ==========================================
// CÁC API DÀNH CHO QUẢN TRỊ QUAN HỆ KHÁCH HÀNG (CRM)
// ==========================================

// [PATCH] /api/crm/approve-reply/:id 
// Cập nhật trạng thái duyệt và sửa nội dung phản hồi. Dùng PATCH vì chỉ cập nhật một phần dữ liệu của Review.
router.patch("/approve-reply/:id", approveReviewReply);

// [GET] /api/crm/strategy
// Lấy chiến lược CRM mới nhất do n8n tổng hợp (Đổ vào trang InteractionPage)
router.get("/strategy", getCRMStrategy);

// [GET] /api/crm/reports
// Lấy toàn bộ lịch sử báo cáo chiến lược CRM (Đổ vào trang ReportPage)
router.get("/reports", getCRMReports);

export default router;
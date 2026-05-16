import express from "express";
import {
  getReviews,      // Lấy danh sách review tổng quát
  updateReply,     // Cập nhật câu trả lời nháp
  resolveReview,   // Đánh dấu review đã xử lý xong
} from "../controllers/review.controller.js";

// IMPORT thêm hàm lấy dữ liệu Highlands từ reviewHighland.controller.js
import { getHighlandReviews } from "../controllers/reviewHighland.controller.js";

const router = express.Router();

// ==========================================
// CÁC ĐƯỜNG DẪN (ROUTES) CHO ĐÁNH GIÁ (REVIEW)
// ==========================================

// [GET] /api/reviews/highland
// Endpoint lấy danh sách đánh giá riêng của Highlands Coffee (kèm thống kê)
router.get("/highland", getHighlandReviews);

// [GET] /api/reviews/
// Endpoint lấy toàn bộ danh sách đánh giá từ các nguồn khác nhau
router.get("/", getReviews); 

// [PATCH] /api/reviews/:id/reply
// Endpoint cập nhật nội dung phản hồi cho một bài đánh giá cụ thể
router.patch("/:id/reply", updateReply); 

export default router;
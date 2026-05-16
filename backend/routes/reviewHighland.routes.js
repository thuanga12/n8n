import express from "express";
import { getHighlandReviews, deleteReview } from "../controllers/reviewHighland.controller.js"; 
import { verifyToken, authorize } from '../middlewares/auth.js';

const router = express.Router();

// ==========================================
// CÁC ĐƯỜNG DẪN (ROUTES) CHO ĐÁNH GIÁ HIGHLANDS (CÓ BẢO MẬT)
// ==========================================

// [GET] /api/reviews-highland/
// Tất cả người dùng đã đăng nhập (User, Manager, Admin) đều có quyền xem danh sách đánh giá
router.get('/', verifyToken, getHighlandReviews);

// [DELETE] /api/reviews-highland/:id
// CHỈ CÓ ADMIN mới có quyền xóa một bài đánh giá khỏi hệ thống
router.delete('/:id', verifyToken, authorize('admin'), deleteReview);

export default router;
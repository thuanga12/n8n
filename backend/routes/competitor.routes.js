import express from "express";
import { getCompetitors } from "../controllers/competitor.controller.js"; 

const router = express.Router();

// ==========================================
// CÁC ĐƯỜNG DẪN (ROUTES) CHO PHÂN TÍCH ĐỐI THỦ
// ==========================================

// [GET] /api/competitors/
// Endpoint dùng để lấy toàn bộ dữ liệu so sánh các thương hiệu
router.get("/", getCompetitors); 

// Xuất router để khai báo trong file app.js (Server chính)
export default router;
import express from "express";
import { getStatistics } from "../controllers/statistics.controller.js";

const router = express.Router();

// ==========================================
// ĐƯỜNG DẪN THỐNG KÊ CHUNG (STATISTICS)
// ==========================================

// [GET] /api/statistics/
// Endpoint lấy các số liệu tổng hợp cho toàn hệ thống
router.get("/", getStatistics);

export default router;
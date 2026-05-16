import express from "express";
import { askConsultant, getChatHistory, clearChatHistory } from "../controllers/ai.controller.js";
import { verifyToken, authorize } from "../middlewares/auth.js";

const router = express.Router();

// ==========================================
// CÁC ĐƯỜNG DẪN (ROUTES) CHO TRỢ LÝ AI (AI CONSULTANT)
// ==========================================

// [POST] /api/ai/chat
// Gửi câu hỏi lên AI. Chỉ dành cho Admin và Manager để đảm bảo bảo mật dữ liệu kinh doanh.
router.post("/chat", verifyToken, authorize("admin", "manager"), askConsultant);

// [GET] /api/ai/history
// Lấy lịch sử các đoạn chat cũ của người dùng hiện tại
router.get("/history", verifyToken, authorize("admin", "manager"), getChatHistory);

// [DELETE] /api/ai/history
// Xóa sạch lịch sử chat để bắt đầu phiên làm việc mới
router.delete("/history", verifyToken, authorize("admin", "manager"), clearChatHistory);

export default router;

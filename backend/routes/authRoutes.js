import express from "express";
import { 
  register, login, updateProfile, 
  getAllUsers, updateUserRole, deleteUser , adminUpdateUser
} from "../controllers/authController.js";
import { verifyToken, authorize } from "../middlewares/auth.js"; // Middleware kiểm tra tính hợp lệ của token và phân quyền

const router = express.Router();

// ==========================================
// CÁC API CÔNG KHAI (Không cần đăng nhập)
// ==========================================
// [POST] /api/auth/register -> Tạo tài khoản mới
router.post("/register", register);
// [POST] /api/auth/login -> Đăng nhập, nhận về Token
router.post("/login", login);

// ==========================================
// CÁC API RIÊNG TƯ (Yêu cầu phải đăng nhập)
// ==========================================
// [PUT] /api/auth/update-profile -> Cập nhật thông tin cá nhân của người đang đăng nhập
// verifyToken chặn lại nếu không có header Authorization hợp lệ
router.put("/update-profile", verifyToken, updateProfile);

// ==========================================
// CÁC API DÀNH RIÊNG CHO QUẢN TRỊ VIÊN (ADMIN)
// ==========================================
// [GET] /api/auth/users -> Lấy danh sách toàn bộ người dùng
router.get("/users", verifyToken, authorize("admin"), getAllUsers);

// [PUT] /api/auth/users/:id -> Sửa quyền (Role) cho một user cụ thể (API cũ)
// Lưu ý: Cần gộp hoặc phân định rõ với API dưới
// router.put("/users/:id", verifyToken, authorize("admin"), updateUserRole);

// [DELETE] /api/auth/users/:id -> Xóa tài khoản của một user
router.delete("/users/:id", verifyToken, authorize("admin"), deleteUser);

// [PUT] /api/auth/users/:id -> Cập nhật toàn bộ thông tin của một user (API mới bao gồm username, password, role)
router.put("/users/:id", verifyToken, authorize("admin"), adminUpdateUser);

export default router;
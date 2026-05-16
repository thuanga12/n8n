import mongoose from 'mongoose';

// Định nghĩa cấu trúc (Schema) cho bảng (Collection) người dùng trong MongoDB
const userSchema = new mongoose.Schema({
  // Tên hiển thị của người dùng, bắt buộc phải có
  username: { type: String, required: true },
  // Email đăng nhập, bắt buộc và không được trùng lặp (unique)
  email: { type: String, required: true, unique: true },
  // Mật khẩu đã được băm (hashed) trước khi lưu vào database
  password: { type: String, required: true },
  // URL ảnh đại diện của người dùng (có thể rỗng)
  avatar: { type: String, default: "" },
  // Phân quyền người dùng, chỉ nhận 1 trong 3 giá trị, mặc định là 'user'
  role: { type: String, enum: ['admin', 'manager', 'user'], default: 'user' }
}, { timestamps: true }); // Tự động tạo createdAt và updatedAt

// Xuất model 'User' để có thể gọi các hàm như User.find(), User.create() ở Controller
export default mongoose.model('User', userSchema);
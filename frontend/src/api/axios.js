import axios from "axios";

// ==========================================
// CẤU HÌNH AXIOS CLIENT (KẾT NỐI API)
// ==========================================

const axiosClient = axios.create({
  // Đường dẫn gốc của API (Backend)
  baseURL: "http://localhost:5001/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// INTERCEPTOR: Tự động đính kèm Token vào Header của mọi yêu cầu gửi đi
// Giúp Backend xác thực được người dùng là ai (Login rồi mới được gọi API)
axiosClient.interceptors.request.use((config) => {
  // Lấy mã Token đã lưu trong trình duyệt khi đăng nhập thành công
  const token = localStorage.getItem("token");
  if (token) {
    // Gán Token vào tiêu chuẩn 'Bearer' của HTTP Header
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default axiosClient;
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginApi } from '../../api/authApi'; // Import hàm gọi API đăng nhập từ thư mục api
import { Mail, Lock, LogIn } from 'lucide-react'; // Các icon cho UI
import { toast } from 'react-hot-toast'; // Thư viện hiển thị thông báo popup

const Login = () => {
  // State lưu trữ dữ liệu người dùng nhập vào
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Hook của react-router-dom dùng để chuyển trang sau khi đăng nhập thành công
  const navigate = useNavigate();

  // Hàm xử lý sự kiện khi submit form
  const handleLogin = async (e) => {
    e.preventDefault(); // Ngăn chặn hành vi reload trang mặc định của form HTML
    try {
      // Gọi API đăng nhập với email và password
      const { data } = await loginApi({ email, password });
      
      // Nếu thành công, Server sẽ trả về Token và thông tin User
      // Lưu Token vào LocalStorage để dùng xác thực cho các request tiếp theo
      localStorage.setItem('token', data.token);
      // Lưu thông tin User (id, tên, quyền) dưới dạng chuỗi JSON
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Hiển thị thông báo chào mừng
      toast.success(`Chào mừng ${data.user.username} quay trở lại!`);
      
      // Chuyển hướng người dùng vào trang Dashboard chính
      navigate('/');
    } catch (err) {
      // Nếu có lỗi (sai email/password), hiển thị thông báo lỗi trả về từ Backend
      toast.error(err.response?.data?.message || 'Email hoặc mật khẩu không đúng!');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      {/* Khối chứa Form đăng nhập */}
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-red-100 rounded-full">
            <LogIn className="text-[#B22830]" size={32} />
          </div>
        </div>
        <h2 className="text-3xl font-bold text-[#B22830] text-center mb-2">Đăng Nhập</h2>
        <p className="text-center text-gray-500 mb-8">Hệ thống giám sát Highlands Coffee</p>

        {/* Form đăng nhập gọi hàm handleLogin khi submit */}
        <form onSubmit={handleLogin} className="space-y-5">
          {/* Input cho Email */}
          <div className="relative">
            <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
            <input 
              type="email" placeholder="Email của bạn" required
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none transition"
              onChange={(e) => setEmail(e.target.value)} // Cập nhật state khi gõ
            />
          </div>

          {/* Input cho Mật khẩu */}
          <div className="relative">
            <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
            <input 
              type="password" placeholder="Mật khẩu" required
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none transition"
              onChange={(e) => setPassword(e.target.value)} // Cập nhật state khi gõ
            />
          </div>

          <button className="w-full bg-[#B22830] hover:bg-[#8e1f25] text-white font-bold py-2.5 rounded-lg transition shadow-md flex justify-center items-center gap-2">
            Vào Hệ Thống
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Chưa có quyền truy cập?{' '}
            <Link to="/register" className="text-[#B22830] font-bold hover:underline">
              Đăng ký tại đây
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
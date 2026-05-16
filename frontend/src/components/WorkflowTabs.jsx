import React from "react";
import { NavLink } from "react-router-dom"; // Dùng NavLink để đổi màu nút nếu đang đứng ở trang đó

// ==========================================
// COMPONENT THANH ĐIỀU HƯỚNG (WORKFLOW TABS)
// Thanh menu nằm ngang ở dưới Header để chuyển qua lại giữa các trang
// Nhận biến isDarkMode để tự đổi màu (Sáng/Tối)
// ==========================================
const WorkflowTabs = ({ isDarkMode }) => {
  // 1. Cấu hình màu nền và màu chữ mặc định cho tất cả các nút
  const baseClass = "px-4 py-3 text-sm font-medium border-b-2 transition whitespace-nowrap flex items-center gap-2";
  
  // 2. Định dạng cho nút đang được CHỌN (Active) dựa theo chế độ Sáng/Tối
  const activeClass = isDarkMode 
    ? "text-red-400 border-red-400 bg-slate-700 font-bold" 
    : "text-[#B22830] border-[#B22830] bg-red-50 font-bold";
    
  // 3. Định dạng cho nút KHÔNG được chọn
  const inactiveClass = isDarkMode
    ? "text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-700"
    : "text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-50";

  return (
    <div className={`flex items-center gap-1 border-b ${isDarkMode ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-white"} px-4 overflow-x-auto no-scrollbar transition-colors`}>
      {/* Tính năng isActive được lấy ra từ thư viện NavLink để tự động gán class */}
      <NavLink to="/" end className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}>
        📊 Tổng quan
      </NavLink>

      <NavLink to="/sentiment" className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}>
        ❤️ Phân tích cảm xúc
      </NavLink>

      <NavLink to="/analysis" className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}>
        🧑‍🤝‍🧑 Theo dõi đối thủ
      </NavLink>

      <NavLink to="/map" className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}>
        🗺️ Bản đồ chi nhánh
      </NavLink>

      <NavLink to="/interaction" className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}>
        💬 Tương tác AI
      </NavLink>
      
      <NavLink to="/users" className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}>
        🗂 Quản trị
      </NavLink>
      <NavLink to="/reports" className={({ isActive }) => `${baseClass} ${isActive ? activeClass : inactiveClass}`}>
        📄 Báo cáo
      </NavLink>
    </div>
  );
};

export default WorkflowTabs;
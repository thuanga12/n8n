import React from "react";
import { Outlet, useNavigate, NavLink } from "react-router-dom"; // Thêm NavLink vào đây
import WorkflowTabs from "../components/WorkflowTabs";
import { User, LogOut, ChevronRight, ShieldAlert, LayoutDashboard, Sparkles, Sun, Moon, Download, RefreshCw } from "lucide-react"; // Import thêm icon cần thiết

export default function AdminLayout() {
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  React.useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDarkMode]);

  // 1. Lấy thông tin user từ localStorage
  const userData = JSON.parse(localStorage.getItem("user")) || { 
    username: "Người dùng", 
    role: "user" 
  };

  // 2. Hàm Đăng xuất
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className={`flex h-screen ${isDarkMode ? "bg-slate-900 text-slate-100" : "bg-slate-100 text-slate-900"} transition-colors duration-300`}>
      {/* Sidebar */}
      <aside className={`w-64 ${isDarkMode ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"} border-r p-4 flex flex-col transition-colors`}>
        <div className="flex-1 overflow-y-auto">
          <h1 className="text-xl font-bold text-[#B22830] mb-6">
            Highland Admin
          </h1>

          {/* HIỂN THỊ PROFILE TRÊN SIDEBAR */}
          <div className={`mb-8 p-3 ${isDarkMode ? "bg-slate-700 border-slate-600" : "bg-slate-50 border-slate-100"} rounded-2xl border flex items-center gap-3 transition-colors`}>
            <div className="w-10 h-10 bg-[#B22830] rounded-full flex items-center justify-center text-white font-bold overflow-hidden border border-slate-200 shadow-sm">
              {userData.avatar ? (
                <img 
                  src={userData.avatar} 
                  alt="avatar" 
                  className="w-full h-full object-cover" 
                />
              ) : (
                userData.username.charAt(0).toUpperCase()
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-800 truncate">
                {userData.username}
              </p>
              <p className={`text-[10px] font-semibold ${isDarkMode ? "text-slate-400" : "text-slate-400"} uppercase tracking-tighter`}>
                {userData.role === 'admin' ? 'Quản trị viên' : 'Nhân viên'}
              </p>
            </div>
          </div>

          <nav className="space-y-2">
            {/* NavLink cho Bảng điều khiển để tự đổi màu khi Active */}
            <NavLink 
              to="/"
              className={({ isActive }) => 
                `flex items-center justify-between p-2.5 rounded-xl transition-all ${
                  isActive ? 'bg-red-50 text-[#B22830] font-bold shadow-sm' : 'text-slate-600 hover:bg-slate-50'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <LayoutDashboard size={18} />
                <span>Bảng điều khiển</span>
              </div>
              <ChevronRight size={14} className="opacity-50" />
            </NavLink>

            <NavLink 
              to="/ai-consultant"
              className={({ isActive }) => 
                `flex items-center justify-between p-2.5 rounded-xl transition-all ${
                  isActive ? 'bg-red-50 text-[#B22830] font-bold shadow-sm' : 'text-slate-600 hover:bg-slate-50'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <Sparkles size={18} className="text-[#B22830]" />
                <span>Trợ lý Chiến lược AI</span>
              </div>
              <ChevronRight size={14} className="opacity-50" />
            </NavLink>
          </nav>
        </div>

        {/* PHẦN DƯỚI CÙNG SIDEBAR - CÀI ĐẶT & ĐĂNG XUẤT */}
        <div className="pt-4 border-t border-slate-100 space-y-1">
          {/* Chỉ hiển thị Quản lý tài khoản nếu là Admin */}
          {userData.role === 'admin' && (
            <NavLink 
              to="/users"
              className={({ isActive }) => 
                `flex items-center gap-3 p-2.5 rounded-xl text-sm transition-all ${
                  isActive ? 'bg-red-50 text-[#B22830] font-bold' : 'text-slate-600 hover:bg-slate-50'
                }`
              }
            >
              <ShieldAlert size={18} /> Quản lý tài khoản
            </NavLink>
          )}

          <button 
            onClick={() => navigate('/profile')}
            className="flex items-center gap-3 w-full p-2.5 text-slate-600 hover:bg-slate-50 rounded-xl text-sm transition-colors"
          >
            <User size={18} /> Hồ sơ của tôi
          </button>
          
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full p-2.5 text-red-600 hover:bg-red-50 rounded-xl text-sm font-medium transition-colors"
          >
            <LogOut size={18} /> Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className={`${isDarkMode ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"} border-b px-6 py-4 flex items-center justify-between shadow-sm z-10 transition-colors`}>
          <h2 className={`text-xl font-semibold ${isDarkMode ? "text-slate-100" : "text-slate-800"}`}>
            Quản lý Danh tiếng Thương hiệu
          </h2>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-xl border transition-all ${
                isDarkMode 
                ? "bg-slate-700 border-slate-600 text-yellow-400 hover:bg-slate-600" 
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
              title={isDarkMode ? "Chế độ sáng" : "Chế độ tối"}
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button 
              className={`p-2 border rounded-xl shadow-sm transition-all active:scale-95 ${
                isDarkMode 
                ? "bg-slate-700 border-slate-600 text-slate-200 hover:bg-slate-600" 
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
              title="Xuất báo cáo"
            >
              <Download size={18} />
            </button>
            <button 
              className="p-2 bg-[#B22830] hover:bg-[#8e1f25] text-white rounded-xl shadow-sm transition-all active:scale-95"
              title="Làm mới dữ liệu"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </header>

        {/* Tabs workflow */}
        <div className={`border-b px-6 ${isDarkMode ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"} transition-colors`}>
          <WorkflowTabs isDarkMode={isDarkMode} />
        </div>

        {/* Scrollable Content Area */}
        <main className={`p-6 overflow-y-auto flex-1 ${isDarkMode ? "bg-slate-900" : "bg-slate-50"} transition-colors`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
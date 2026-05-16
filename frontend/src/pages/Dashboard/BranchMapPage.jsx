import React, { useState, useEffect } from 'react';
import { MapPin, Search, Filter, TrendingUp, Users, MessageSquare, AlertCircle, RefreshCw } from 'lucide-react';
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter, ZAxis } from 'recharts';
import { useDarkMode } from '../../hooks/useDarkMode';
import { getPlaces } from '../../api/reviewApi'; // Import API lấy dữ liệu thực

// ==========================================
// TRANG BẢN ĐỒ CHI NHÁNH (BRANCH MAP PAGE)
// Chức năng: Hiển thị trực quan vị trí và "sức khỏe" của các chi nhánh trên bản đồ (giả lập)
// Giúp quản lý biết khu vực nào đang có nhiều review tiêu cực hoặc cần chú ý
// ==========================================
const BranchMapPage = () => {
  const [searchTerm, setSearchTerm] = useState(''); // State để tìm kiếm chi nhánh theo tên
  const [branches, setBranches] = useState([]); // State lưu danh sách chi nhánh thực từ DB
  const [loading, setLoading] = useState(true);
  const isDark = useDarkMode(); // Lấy trạng thái Sáng/Tối từ Hook
  const tickColor = isDark ? "#94a3b8" : "#64748b";
  const gridColor = isDark ? "#334155" : "#e2e8f0";

  // 1. LẤY DỮ LIỆU THỰC TỪ DATABASE (Bảng places)
  useEffect(() => {
    const fetchPlaces = async () => {
      try {
        setLoading(true);
        const data = await getPlaces();
        
        // CHỈ LẤY CÁC CHI NHÁNH CỦA HIGHLANDS COFFEE
        const highlandsOnly = data.filter(item => 
          item.title.toLowerCase().includes('highlands')
        );

        // Chuyển đổi dữ liệu từ MongoDB sang định dạng của Component
        const mappedData = highlandsOnly.map(item => {
          // Xử lý chuỗi GPS "lat, lon"
          const [lat, lon] = item.gps.split(',').map(num => parseFloat(num.trim()));
          
          // Hàm giả lập chuyển tọa độ GPS sang % (x, y) để vẽ trên bản đồ Mock
          const x = ((lon - 108.15) / 0.2) * 100;
          const y = ((16.15 - lat) / 0.2) * 100;

          // Xác định trạng thái dựa trên điểm rating thực tế
          let status = 'Good';
          if (item.rating < 3.5) status = 'Critical';
          else if (item.rating < 4.5) status = 'Warning';

          return {
            id: item._id,
            name: item.title,
            address: item.address,
            status: status,
            reputation: item.rating,
            sentiment: Math.round(item.rating * 20), // Ước tính % cảm xúc dựa trên rating
            mentions: item.reviews_count,
            coord: { x, y }
          };
        });

        setBranches(mappedData);
      } catch (error) {
        console.error("Lỗi fetch chi nhánh:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPlaces();
  }, []);

  // 2. TÍNH TOÁN CÁC CHỈ SỐ THỰC TẾ (REAL STATS)
  const realStats = React.useMemo(() => {
    if (branches.length === 0) return null;

    const avgReputation = (branches.reduce((acc, b) => acc + b.reputation, 0) / branches.length).toFixed(1);
    const totalMentions = branches.reduce((acc, b) => acc + b.mentions, 0);
    const riskCount = branches.filter(b => b.status === 'Critical').length;
    const avgSentiment = Math.round(branches.reduce((acc, b) => acc + b.sentiment, 0) / branches.length);

    return [
      { label: 'Rating Trung Bình', value: `${avgReputation}/5`, icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
      { label: 'Tổng Lượt Nhắc', value: totalMentions.toLocaleString(), icon: MessageSquare, color: 'text-[#B22830]', bg: 'bg-red-50 dark:bg-red-900/20' },
      { label: 'Chi Nhánh Rủi Ro', value: riskCount, icon: AlertCircle, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-900/20' },
      { label: 'Điểm Cảm Xúc TB', value: `${avgSentiment}%`, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    ];
  }, [branches]);

  // Hàm lọc chi nhánh dựa trên từ khóa người dùng nhập vào ô tìm kiếm
  const filteredBranches = branches.filter(b => 
    b.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 2. HÀM QUY ĐỊNH MÀU SẮC TRẠNG THÁI
  const getStatusColor = (status) => {
    switch (status) {
      case 'Good': return 'bg-emerald-500';   // Xanh lá: Hoạt động tốt
      case 'Warning': return 'bg-amber-500'; // Vàng: Cần chú ý
      case 'Critical': return 'bg-rose-500'; // Đỏ: Rủi ro cao/Khủng hoảng
      default: return 'bg-slate-500';
    }
  };

  // Hàm lấy màu nền nhạt cho Badge trạng thái
  const getStatusBg = (status) => {
    switch (status) {
      case 'Good': return 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800';
      case 'Warning': return 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800';
      case 'Critical': return 'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-900/20 dark:text-rose-400 dark:border-rose-800';
      default: return 'bg-slate-50 text-slate-700 border-slate-100 dark:bg-slate-900/20 dark:text-slate-400 dark:border-slate-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* --- PHẦN TIÊU ĐỀ VÀ TÌM KIẾM --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <MapPin className="text-[#B22830]" /> Bản đồ Danh tiếng Chi nhánh
          </h2>
          <p className="text-slate-500 dark:text-slate-400">Giám sát sức khỏe thương hiệu theo vị trí địa lý</p>
        </div>
        
        <div className="flex w-full md:w-auto gap-3">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm chi nhánh..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#B22830] focus:border-transparent outline-none transition-all dark:text-slate-200"
            />
          </div>
          <button className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all">
            <Filter size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Map Visualization */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 min-h-[500px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Bản đồ Phân bổ Đà Nẵng</h3>
            <div className="flex gap-4 text-xs font-medium">
              <div className="flex items-center gap-1.5 dark:text-slate-400"><span className="w-3 h-3 rounded-full bg-emerald-500"></span> Tốt</div>
              <div className="flex items-center gap-1.5 dark:text-slate-400"><span className="w-3 h-3 rounded-full bg-amber-500"></span> Cảnh báo</div>
              <div className="flex items-center gap-1.5 dark:text-slate-400"><span className="w-3 h-3 rounded-full bg-rose-500"></span> Rủi ro</div>
            </div>
          </div>
          
          <div className="flex-1 relative bg-slate-50 dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 overflow-hidden">
            {/* Mock Map Background - Using an SVG-like representation of Da Nang coastline */}
            <div className="absolute inset-0 opacity-10 dark:opacity-20 pointer-events-none">
              <svg viewBox="0 0 100 100" className="w-full h-full fill-slate-300 dark:fill-slate-100">
                <path d="M40,0 L45,20 L50,40 L55,60 L60,80 L55,100 L30,100 L25,80 L20,60 L15,40 L10,20 L5,0 Z" />
              </svg>
            </div>
            
            {/* Interactive Pins */}
            {loading ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <RefreshCw className="animate-spin text-[#B22830]" size={32} />
              </div>
            ) : filteredBranches.map((branch) => (
              <div 
                key={branch.id}
                className="absolute transition-all cursor-pointer group"
                style={{ left: `${branch.coord.x}%`, top: `${branch.coord.y}%` }}
              >
                <div className={`w-8 h-8 rounded-full border-4 border-white dark:border-slate-800 shadow-lg flex items-center justify-center transform group-hover:scale-125 transition-transform ${getStatusColor(branch.status)}`}>
                  <MapPin size={14} className="text-white" />
                </div>
                
                {/* Tooltip on Hover */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl p-3 border border-slate-100 dark:border-slate-700 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-10">
                  <p className="font-bold text-sm text-slate-800 dark:text-slate-100">{branch.name}</p>
                  <div className="mt-2 space-y-1">
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-500 dark:text-slate-400">Danh tiếng:</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">{branch.reputation}/5</span>
                    </div>
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-500 dark:text-slate-400">Cảm xúc:</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">{branch.sentiment}%</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            <div className="absolute bottom-4 left-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-[10px] text-slate-500 dark:text-slate-400">
              * Tọa độ được mô phỏng dựa trên dữ liệu Google Maps
            </div>
          </div>
        </div>

        {/* Right: Branch List */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 flex flex-col h-[500px]">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4">Chi tiết Chi nhánh</h3>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
            {filteredBranches.map((branch) => (
              <div 
                key={branch.id} 
                className="p-3 rounded-2xl border border-slate-50 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm group-hover:text-[#B22830] transition-colors">{branch.name}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{branch.address}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBg(branch.status)}`}>
                    {branch.status === 'Good' ? 'Ổn định' : branch.status === 'Warning' ? 'Cảnh báo' : 'Rủi ro'}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-2 mt-3">
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-2 rounded-xl">
                    <p className="text-[9px] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">Cảm xúc</p>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{branch.sentiment}%</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-2 rounded-xl">
                    <p className="text-[9px] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider">Lượt nhắc</p>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{branch.mentions.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Statistics Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {realStats && realStats.map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-800 p-5 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-slate-800 dark:text-slate-100">{stat.value}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Chart Section */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
        <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-6">So sánh Hiệu quả giữa các Chi nhánh</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={filteredBranches}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: tickColor, fontSize: 10 }}
                interval={0}
                angle={-15}
                textAnchor="end"
              />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 10 }} />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '16px', 
                  border: 'none', 
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                  backgroundColor: isDark ? '#1e293b' : '#fff',
                  color: isDark ? '#f1f5f9' : '#1e293b'
                }}
                itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
              />
              <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: '20px', fontSize: '12px', color: tickColor }} />
              <Bar dataKey="mentions" name="Lượt nhắc" fill="#B22830" radius={[4, 4, 0, 0]} barSize={24} />
              <Line type="monotone" dataKey="sentiment" name="Chỉ số cảm xúc (%)" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981' }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default BranchMapPage;

import React, { useState, useEffect, useRef } from "react";
// Import các icon từ thư viện lucide-react để làm đẹp giao diện
import { 
  Send, Bot, User, Sparkles, MessageSquare, 
  Trash2, RefreshCw, ChevronRight, Zap, Target, TrendingUp 
} from "lucide-react";
// Import các hàm API dùng để tương tác với Backend (hệ thống AI)
import { askAIConsultant, getAIChatHistory, clearAIChatHistory } from "../../api/aiApi";
// Import thư viện thông báo toast để hiển thị popup thành công/lỗi
import { toast } from "react-hot-toast";

// Component QuickQuery: Nút "Truy vấn nhanh" ở thanh bên phải
const QuickQuery = ({ icon: Icon, text, onClick }) => (
  <button 
    // Khi click vào nút, gọi hàm onClick (tương ứng với handleSend) với nội dung là text
    onClick={() => onClick(text)}
    className="flex items-center gap-3 p-4 bg-white border border-slate-100 rounded-2xl hover:border-[#B22830] hover:shadow-md transition-all text-left group"
  >
    <div className="p-2 bg-slate-50 text-slate-400 group-hover:bg-[#B22830]/10 group-hover:text-[#B22830] rounded-xl transition-colors">
      {/* Hiển thị icon được truyền vào qua props */}
      <Icon size={18} />
    </div>
    {/* Hiển thị nội dung chữ của truy vấn */}
    <span className="text-sm font-bold text-slate-600 group-hover:text-slate-900">{text}</span>
  </button>
);

// Component Message: Đại diện cho một bong bóng chat (tin nhắn) trên giao diện
const Message = ({ role, content }) => {
  // isAI kiểm tra xem tin nhắn này là của AI (assistant/model) hay của người dùng
  const isAI = role === "assistant" || role === "model";
  return (
    // Căn trái nếu là AI, căn phải nếu là người dùng
    <div className={`flex gap-4 ${isAI ? "justify-start" : "justify-end"}`}>
      {/* Avatar của AI */}
      {isAI && (
        <div className="w-10 h-10 rounded-2xl bg-[#B22830] flex items-center justify-center text-white shadow-lg shrink-0">
          <Bot size={20} />
        </div>
      )}
      {/* Khối chứa nội dung tin nhắn, thay đổi màu sắc dựa trên người gửi */}
      <div className={`max-w-[80%] p-5 rounded-3xl shadow-sm border ${
        isAI 
          ? "bg-white border-slate-100 text-slate-800 rounded-tl-none" // Style cho AI
          : "bg-slate-900 border-slate-800 text-white rounded-tr-none" // Style cho User
      }`}>
        {/* Tên người gửi ở phía trên tin nhắn */}
        <div className="text-xs font-black uppercase tracking-widest mb-2 opacity-50 flex items-center gap-2">
          {isAI ? <><Sparkles size={12} /> AI Strategy Consultant</> : <><User size={12} /> Manager</>}
        </div>
        {/* Nội dung tin nhắn. whitespace-pre-wrap giúp giữ nguyên dấu xuống dòng */}
        <div className="text-sm leading-relaxed whitespace-pre-wrap">
          {content}
        </div>
      </div>
      {/* Avatar của người dùng */}
      {!isAI && (
        <div className="w-10 h-10 rounded-2xl bg-slate-200 flex items-center justify-center text-slate-600 shadow-md shrink-0">
          <User size={20} />
        </div>
      )}
    </div>
  );
};

// Component chính AIConsultantPage
const AIConsultantPage = () => {
  // State lưu trữ mảng các tin nhắn (messages). Khởi tạo với 1 lời chào mẫu từ AI
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Xin chào! Tôi là Trợ lý Chiến lược AI của Highlands Coffee. Tôi đã sẵn sàng phân tích dữ liệu và tư vấn cho bạn về vận hành, chăm sóc khách hàng và phát triển thương hiệu. Bạn muốn hỏi tôi điều gì hôm nay?" }
  ]);
  // State lưu trữ nội dung đang gõ trong ô input
  const [input, setInput] = useState("");
  // State lưu trữ trạng thái đang đợi AI trả lời (loading)
  const [isLoading, setIsLoading] = useState(false);
  // Ref để theo dõi thẻ div cuộn, giúp tự động cuộn xuống cuối cùng khi có tin nhắn mới
  const scrollRef = useRef(null);

  // useEffect này chạy 1 lần duy nhất khi component vừa được render (mount)
  // Lấy lịch sử từ Database để khôi phục lại các đoạn chat cũ
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const res = await getAIChatHistory();
        if (res.success && res.messages.length > 0) {
          // Nếu có lịch sử chat, cập nhật state messages
          setMessages(res.messages);
        }
      } catch (error) {
        console.error("Không thể tải lịch sử chat");
      }
    };
    loadHistory();
  }, []); // Mảng dependency rỗng => chỉ chạy khi mount

  // useEffect này chạy mỗi khi mảng `messages` thay đổi (có tin nhắn mới)
  // Tính năng: Tự động cuộn trang xuống dòng tin nhắn cuối cùng
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Hàm xử lý hành động gửi tin nhắn
  // Tham số text mặc định là biến input, nhưng có thể truyền vào trực tiếp từ QuickQuery
  const handleSend = async (text = input) => {
    // Nếu text trống hoặc hệ thống đang loading (AI đang phản hồi) thì bỏ qua
    if (!text.trim() || isLoading) return;

    // Tạo object tin nhắn của người dùng và cập nhật vào mảng messages hiện tại
    const userMessage = { role: "user", content: text };
    setMessages(prev => [...prev, userMessage]);
    
    // Xóa ô nhập liệu và bật trạng thái loading
    setInput("");
    setIsLoading(true);

    try {
      // Chỉ gửi nội dung (role và content) lên API, loại bỏ các thuộc tính thừa như _id
      const historyForAI = messages.map(m => ({ 
        role: m.role, 
        content: m.content 
      }));

      // Gọi API tương tác với Gemini AI
      const res = await askAIConsultant(text, historyForAI);
      
      // Nếu API trả lời thành công
      if (res.success) {
        // Thêm câu trả lời của AI vào danh sách tin nhắn
        setMessages(prev => [...prev, { role: "assistant", content: res.answer }]);
      } else {
        // Thông báo lỗi từ server nếu có
        const errMsg = res.message || "AI đang bận, vui lòng thử lại sau!";
        toast.error(errMsg);
      }
    } catch (error) {
      // Hiển thị popup lỗi nếu kết nối thất bại
      toast.error("AI hiện đang bận hoặc quá tải. Vui lòng thử lại sau.");
    } finally {
      setIsLoading(false); // Tắt trạng thái loading
    }
  };

  // 6. HÀM XÓA SẠCH LỊCH SỬ CHAT
  const handleClearHistory = async () => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử trò chuyện?")) return;
    
    try {
      await clearAIChatHistory(); // Gọi API xóa trên Server
      setMessages([ // Reset lại state về lời chào mặc định ban đầu
        { role: "assistant", content: "Đã xóa lịch sử. Tôi có thể hỗ trợ gì mới cho bạn không?" }
      ]);
      toast.success("Đã xóa lịch sử chat");
    } catch (error) {
      toast.error("Không thể xóa lịch sử chat");
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] space-y-6">
      {/* ================= Phần Header (Tiêu đề và Nút Xóa) ================= */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Sparkles className="text-[#B22830]" /> AI Strategic <span className="text-[#B22830]">Consultant</span>
          </h1>
          <p className="text-slate-500 font-bold text-xs uppercase tracking-[0.2em] mt-1">
            Dữ liệu phân tích thời gian thực từ CRM & Reviews
          </p>
        </div>
        {/* Nút xóa lịch sử trò chuyện */}
        <button 
          onClick={handleClearHistory}
          className="p-4 bg-white border border-slate-200 rounded-2xl hover:bg-red-50 hover:text-red-600 transition-all shadow-sm"
          title="Xóa hội thoại"
        >
          <Trash2 size={20} />
        </button>
      </div>

      {/* ================= Vùng hiển thị chính (Gồm Chat và Sidebar) ================= */}
      <div className="flex-1 flex gap-6 overflow-hidden">
        
        {/* ---- Vùng Chat chính ---- */}
        <div className="flex-1 flex flex-col bg-slate-50/50 rounded-[40px] border border-slate-200 overflow-hidden relative shadow-inner">
          
          {/* Nơi chứa danh sách tin nhắn. Sử dụng ref để cuộn. */}
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth"
          >
            {/* Lặp qua mảng messages để render từng Component Message */}
            {messages.map((msg, i) => (
              <Message key={i} {...msg} />
            ))}
            
            {/* Hiển thị hiệu ứng loading (3 dấu chấm nhấp nháy) khi chờ AI trả lời */}
            {isLoading && (
              <div className="flex gap-4 justify-start animate-pulse">
                <div className="w-10 h-10 rounded-2xl bg-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                  <Bot size={20} />
                </div>
                <div className="bg-white border border-slate-100 p-5 rounded-3xl rounded-tl-none shadow-sm">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ---- Vùng Nhập Liệu (Input) ---- */}
          <div className="p-8 bg-white border-t border-slate-100">
            <div className="relative flex items-center">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                // Gửi tin nhắn khi nhấn phím Enter
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Hỏi AI về chiến lược kinh doanh hoặc phân tích review..."
                className="w-full pl-6 pr-20 py-5 bg-slate-100 border-none rounded-[24px] focus:ring-2 focus:ring-[#B22830] outline-none text-sm font-medium shadow-inner"
              />
              <button 
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                className="absolute right-2 p-4 bg-[#B22830] text-white rounded-2xl shadow-lg hover:bg-red-800 transition-all disabled:opacity-50 active:scale-95"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* ---- Cột Sidebar hiển thị truy vấn nhanh ---- */}
        <div className="w-80 space-y-6 hidden xl:block">
          {/* Các nút bấm gửi câu hỏi có sẵn */}
          <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm space-y-6">
            <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest flex items-center gap-2">
              <Zap size={16} className="text-yellow-500" /> Truy vấn nhanh
            </h3>
            <div className="flex flex-col gap-3">
              <QuickQuery 
                icon={TrendingUp} 
                text="Tóm tắt sức khỏe thương hiệu hiện tại" 
                onClick={handleSend}
              />
              <QuickQuery 
                icon={Target} 
                text="Tại sao chi nhánh Đà Nẵng bị khách chê?" 
                onClick={handleSend}
              />
              <QuickQuery 
                icon={MessageSquare} 
                text="Gợi ý cách cải thiện dịch vụ tại quầy" 
                onClick={handleSend}
              />
              <QuickQuery 
                icon={RefreshCw} 
                text="So sánh hiệu suất với đối thủ Katinat" 
                onClick={handleSend}
              />
            </div>
          </div>

          {/* Box trang trí năng lực AI */}
          <div className="bg-[#B22830] p-8 rounded-[40px] text-white shadow-xl relative overflow-hidden group">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 blur-3xl rounded-full group-hover:scale-150 transition-transform duration-700"></div>
            <div className="relative z-10 space-y-4">
              <h4 className="font-black text-sm uppercase tracking-widest">AI Capability</h4>
              <p className="text-xs font-medium text-red-100 leading-relaxed italic">
                "Tôi có thể phân tích dữ liệu CRM từ n8n, so sánh các chỉ số Churn Risk và đưa ra lộ trình hành động cụ thể cho từng chi nhánh."
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIConsultantPage;
